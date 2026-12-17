<script lang="ts" module>
    import type { RawSymbol, Position } from '../game/types';

    export type EmitterEventBoard =
        | { type: 'boardSettle'; board: RawSymbol[][] }
        | { type: 'boardShow' }
        | { type: 'boardHide' }
        | {
              type: 'boardWithAnimateSymbols';
              symbolPositions: Position[];
              lineWins?: { win: number; positions: Position[] }[];
          }
        | { type: 'winLinesFastReset' };
</script>

<script lang="ts">
    import { Container, Graphics } from 'pixi-svelte';
    import { BoardContext, OnHotkey } from 'components-shared';
    import { BOOK_AMOUNT_MULTIPLIER } from 'constants-shared/bet';
    import { stateBet } from 'state-shared';
    import { bookEventAmountToBetAmountMultiplier, bookEventAmountToCurrencyString } from 'utils-shared/amount';
    import { desktopHudLayout } from 'utils-layout';
    import { getContext } from '../game/context';
    import { getSymbolInfo, getSymbolX, getSymbolY } from '../game/utils';

    import BoardContainer from './BoardContainer.svelte';
    import BoardMask from './BoardMask.svelte';
    import BoardBase from './BoardBase.svelte';
    import LineWinFall from './LineWinFall.svelte';
    import WinHalos from './WinHalos.svelte';

    const context = getContext();

    // Multiple of the base bet. 5× starts blue, 20× green, 100× red, 500× purple.
    const lineWinFill = (bookAmount: number) => {
        const multiple = bookEventAmountToBetAmountMultiplier(bookAmount);
        if (multiple >= 500) return 0xc45cff;
        if (multiple >= 100) return 0xff3a3a;
        if (multiple >= 20) return 0x3dff6e;
        if (multiple >= 5) return 0x3aa0ff;
        return 0xffffff;
    };

    // Win readout in the same board space the falling values use.
    // Desktop HUD is in canvas pixels. Portrait, tablet, and landscape put it
    // inside the bottom-aligned standard layout (see LayoutPortrait / LayoutLandscape).
    const winMeterBoardPoint = () => {
        const canvas = context.stateLayoutDerived.canvasSizes();
        const layout = context.stateLayoutDerived.layoutType();
        const standard = context.stateLayoutDerived.mainLayoutStandard();
        const standardToCanvas = (localX: number, localY: number) => {
            const scale = standard.scale || 1;
            const outerY = canvas.height * 0.5 - standard.height * scale * 0.5;
            return {
                x: standard.x + (localX - standard.width * 0.5) * scale,
                y: outerY + standard.y + (localY - standard.height * 0.5) * scale,
            };
        };
        let canvasPoint = { x: canvas.width * 0.5, y: canvas.height * 0.85 };
        if (layout === 'desktop') {
            const hud = desktopHudLayout(canvas.width, canvas.height);
            canvasPoint = { x: hud.winX, y: hud.winY };
        } else if (layout === 'landscape') {
            const base = 150 * 1.1;
            const barW = base * (188 / 116) + 1000 + base * (373 / 116);
            const valueX = 910;
            const valueY = base * 0.5 + 8;
            canvasPoint = standardToCanvas(
                standard.width * 0.5 + valueX - barW * 0.5,
                standard.height - base - 40 + valueY,
            );
        } else {
            const winY =
                layout === 'portrait' ? 0.12 : layout === 'tablet' ? 0.2 : 0.22;
            const winScale = layout === 'tablet' ? 1.8 : 2.5;
            canvasPoint = standardToCanvas(
                standard.width * 0.5,
                standard.height * winY + 10 * winScale,
            );
        }
        const main = context.stateLayoutDerived.mainLayout();
        const board = context.stateGameDerived.boardLayout();
        const scale = main.scale || 1;
        return {
            x: (canvasPoint.x - main.x) / scale - board.x + board.pivot.x + main.width * 0.5,
            y: (canvasPoint.y - main.y) / scale - board.y + board.pivot.y + main.height * 0.5,
        };
    };

    const FALL_MS = 1100;
    const FAST_WIN_LINE_MS = FALL_MS / 10;
    const FALL_STAGGER = 0.34;

    let show = $state(true);
    let skipResolve: (() => void) | null = $state(null);
    let isWaitingForSymbols = $state(false);
    type LineFall = {
        id: number;
        x: number;
        y: number;
        toX: number;
        toY: number;
        text: string;
        fill: number;
        duration: number;
        hold?: boolean;
        onarrive?: () => void;
    };

    let lineFalls = $state<LineFall[]>([]);
    let lineFallId = 0;
    let fastWinLines = false;
    let lineStartedAt = 0;
    let winLineTimer: ReturnType<typeof setTimeout> | null = null;
    let endCurrentFall: (() => void) | null = null;

    let winPreviewShown = false;
    $effect(() => {
        if (winPreviewShown) return;
        if (typeof window === 'undefined') return;
        if (new URLSearchParams(window.location.search).get('winPreview') !== '1') return;
        winPreviewShown = true;
        const samples = [2, 5, 20, 100, 500];
        lineFalls = samples.map((multiple, index) => ({
            id: index + 1,
            x: getSymbolX(2),
            y: getSymbolY(index + 1),
            toX: getSymbolX(2),
            toY: getSymbolY(index + 1),
            text: `${bookEventAmountToCurrencyString(multiple * BOOK_AMOUNT_MULTIPLIER)}  ${multiple}×`,
            fill: lineWinFill(multiple * BOOK_AMOUNT_MULTIPLIER),
            duration: 0,
            hold: true,
        }));
    });

    const clearWinLineTimer = () => {
        if (winLineTimer) {
            clearTimeout(winLineTimer);
            winLineTimer = null;
        }
    };

    const resolveWinLine = () => {
        const resolve = skipResolve;
        clearWinLineTimer();
        skipResolve = null;
        resolve?.();
    };

    const speedUpWinLines = () => {
        if (!endCurrentFall || fastWinLines) return;
        fastWinLines = true;
        const elapsed = performance.now() - lineStartedAt;
        const remaining = Math.max(0, FALL_MS - elapsed);
        const finish = endCurrentFall;
        clearWinLineTimer();
        winLineTimer = setTimeout(() => {
            winLineTimer = null;
            if (endCurrentFall === finish) finish();
        }, remaining / 10);
    };

    const handleSkip = () => {
        if (skipResolve) resolveWinLine();
    };

    const forceStatic = (symbol: any, reelIdx: number, rowIdx: number, label: string) => {
        if (!symbol) return;
        if (symbol.symbolState !== 'postWinStatic') {
            symbol.symbolState = 'postWinStatic';
            if (symbol.oncomplete) {
                symbol.oncomplete();
                symbol.oncomplete = null;
            }
        }
    };

    context.eventEmitter.subscribeOnMount({
        stopButtonClick: () => {
            if (
                context.stateGameDerived.skipExpandingWild() ||
                context.stateGameDerived.skipBaitToNextReel()
            ) {
                queueMicrotask(() => context.eventEmitter.broadcast({ type: 'stopButtonEnable' }));
                return;
            }
            context.stateGameDerived.enhancedBoard.stop();
            handleSkip();
        },
        anticipationSkip: () => {
            if (
                !context.stateGameDerived.skipExpandingWild() &&
                !context.stateGameDerived.skipBaitToNextReel()
            )
                return;
            queueMicrotask(() => context.eventEmitter.broadcast({ type: 'stopButtonEnable' }));
        },
        boardSettle: ({ board }) => {
            context.stateGame.board.forEach((reel, rIdx) => {
                reel.reelState.symbols.forEach((symbol, sIdx) => {
                    const isScatter = symbol.id === 1 || symbol.name?.toLowerCase().includes('scatter');
                    if (isScatter) {
                        forceStatic(symbol, rIdx, sIdx, 'SETTLE');
                    }
                });
            });
            context.stateGameDerived.enhancedBoard.settle(board);
        },
        boardShow: () => (show = true),
        boardHide: () => (show = false),
        bonusSkip: () => {
            fastWinLines = false;
            context.stateGameDerived.enhancedBoard.stop();
            handleSkip();
        },
        winLinesFastReset: () => {
            fastWinLines = false;
        },
        boardWithAnimateSymbols: async ({ symbolPositions, lineWins = [] }) => {
            isWaitingForSymbols = true;
            context.stateGame.symbolIdle = null;
            context.stateGame.winHalos = symbolPositions.map((pos) => ({ reel: pos.reel, row: pos.row }));
            context.stateGame.winHaloToken += 1;

            const symbols = symbolPositions.flatMap((pos) => {
                const symbol = context.stateGame.board[pos.reel]?.reelState.symbols[pos.row];
                return symbol ? [symbol] : [];
            });
            const animations = symbolPositions.map((pos) => {
                const symbol = context.stateGame.board[pos.reel]?.reelState.symbols[pos.row];
                if (!symbol) return Promise.resolve();
                const winInfo = getSymbolInfo({ rawSymbol: symbol.rawSymbol, state: 'win' });
                const playsSheet = winInfo.type === 'spriteSheet' && winInfo.play && !winInfo.loop;
                const playsSpine = winInfo.type === 'spine';
                // An expanding wild covers the whole reel, so that symbol never mounts and cannot finish.
                const covered = context.stateGame.expandingWilds.some((wild) => wild.wild.reel === pos.reel);
                if ((!playsSheet && !playsSpine) || covered) {
                    forceStatic(symbol, pos.reel, pos.row, 'WIN_SHOW');
                    return Promise.resolve();
                }
                return new Promise<void>((resolve) => {
                    let settled = false;
                    const finish = () => {
                        if (settled) return;
                        settled = true;
                        resolve();
                    };
                    const frameMs =
                        'animationSpeed' in winInfo ? 1000 / (winInfo.animationSpeed * 60) : 74;
                    const timer = setTimeout(finish, playsSheet ? 36 * frameMs : 2000);
                    symbol.oncomplete = () => {
                        clearTimeout(timer);
                        finish();
                    };
                    symbol.symbolState = 'win';
                });
            });

            const meter = winMeterBoardPoint();
            const credited = new Set<number>();
            const creditIndex = (index: number) => {
                if (credited.has(index)) return;
                credited.add(index);
                stateBet.winBookEventAmount += lineWins[index].win;
            };
            const makeFall = (lineWin: (typeof lineWins)[number]) => {
                const points = lineWin.positions.flatMap((pos) => {
                    const symbol = context.stateGame.board[pos.reel]?.reelState.symbols[pos.row];
                    if (!symbol) return [];
                    return [{ x: getSymbolX(pos.reel), y: symbol.symbolY() }];
                });
                if (points.length === 0) return null;
                const x = points.reduce((sum, point) => sum + point.x, 0) / points.length;
                const y = points.reduce((sum, point) => sum + point.y, 0) / points.length;
                lineFallId += 1;
                return {
                    id: lineFallId,
                    x,
                    y,
                    toX: meter.x,
                    toY: meter.y,
                    text: bookEventAmountToCurrencyString(lineWin.win),
                    fill: lineWinFill(lineWin.win),
                    duration: fastWinLines ? FAST_WIN_LINE_MS : FALL_MS,
                };
            };

            const stopAnimations = () => {
                for (const symbol of symbols) {
                    const done = symbol.oncomplete;
                    symbol.oncomplete = () => {};
                    done?.();
                }
            };
            let aborted = false;
            const finishLifetimes: (() => void)[] = [];
            skipResolve = () => {
                aborted = true;
                for (let index = 0; index < lineWins.length; index += 1) creditIndex(index);
                clearWinLineTimer();
                stopAnimations();
                lineFalls = [];
                context.stateGame.winHalos = [];
                for (const finish of finishLifetimes) finish();
                endCurrentFall?.();
            };
            const dropLines = async () => {
                const lifetimes: Promise<void>[] = [];
                for (const [index, lineWin] of lineWins.entries()) {
                    if (aborted) break;
                    const fall = makeFall(lineWin);
                    if (!fall) {
                        creditIndex(index);
                        continue;
                    }
                    lifetimes.push(
                        new Promise<void>((resolve) => {
                            let settled = false;
                            let timer: ReturnType<typeof setTimeout>;
                            const settle = () => {
                                if (settled) return;
                                settled = true;
                                clearTimeout(timer);
                                creditIndex(index);
                                if (!aborted) lineFalls = lineFalls.filter((item) => item.id !== fall.id);
                                resolve();
                            };
                            timer = setTimeout(settle, fall.duration + 80);
                            fall.onarrive = settle;
                            finishLifetimes.push(() => {
                                clearTimeout(timer);
                                if (settled) return;
                                settled = true;
                                resolve();
                            });
                        }),
                    );
                    lineFalls = [...lineFalls, fall];
                    if (aborted) break;
                    lineStartedAt = performance.now();
                    const stagger = fall.duration * FALL_STAGGER;
                    await new Promise<void>((resolve) => {
                        let settled = false;
                        const finish = () => {
                            if (settled) return;
                            settled = true;
                            if (endCurrentFall === finish) endCurrentFall = null;
                            clearWinLineTimer();
                            resolve();
                        };
                        endCurrentFall = finish;
                        winLineTimer = setTimeout(finish, stagger);
                    });
                }
                await Promise.all(lifetimes);
            };

            await Promise.all([dropLines(), Promise.all(animations)]);

            for (const symbol of symbols) {
                symbol.oncomplete = () => {};
                if (symbol.symbolState === 'win') symbol.symbolState = 'postWinStatic';
            }
            lineFalls = [];
            context.stateGame.winHalos = [];
            isWaitingForSymbols = false;
            skipResolve = null;
            clearWinLineTimer();
        }
    });

    context.stateGameDerived.enhancedBoard.readyToSpinEffect();
</script>

{#if show}
    <BoardContext animate={false}>
        <BoardContainer>
            <BoardMask />
            <WinHalos />
            <BoardBase hideMulti={true} />
        </BoardContainer>
    </BoardContext>

    <BoardContext animate={true}>
        <BoardContainer>
            <BoardBase hideMulti={true} />
        </BoardContainer>
    </BoardContext>

    {#if lineFalls.length > 0}
        <Container
            x={context.stateGameDerived.boardLayout().x}
            y={context.stateGameDerived.boardLayout().y}
            pivot={context.stateGameDerived.boardLayout().pivot}
        >
            {#each lineFalls as fall (fall.id)}
                <LineWinFall
                    x={fall.x}
                    y={fall.y}
                    toX={fall.toX}
                    toY={fall.toY}
                    text={fall.text}
                    fill={fall.fill}
                    duration={fall.duration}
                    hold={fall.hold}
                    onarrive={fall.onarrive}
                />
            {/each}
        </Container>
    {/if}

    {#if isWaitingForSymbols}
        <Graphics
            zIndex={200000}
            interactive={true}
            onclick={speedUpWinLines}
            draw={(g) => {
                const layout = context.stateLayoutDerived;
                const main = typeof layout.mainLayout === 'function' ? layout.mainLayout() : layout.mainLayout;
                g.clear();
                g.rect(0, 0, main.width, main.height);
                g.fill({ color: 0x000000, alpha: 0.001 });
            }}
        />
        <OnHotkey hotkey="Space" onpress={speedUpWinLines} />
    {/if}
{/if}