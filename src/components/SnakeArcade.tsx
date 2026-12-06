import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import '../styles/SnakeArcade.css';

type Direction = 'up' | 'down' | 'left' | 'right';
type GameMode = 'attract' | 'playing' | 'paused' | 'gameover';
type Point = { x: number; y: number };
type GameModel = {
  snake: Point[];
  direction: Direction;
  nextDirection: Direction;
  food: Point;
  score: number;
};

const GRID_SIZE = 20;
const CELL_SIZE = 16;
const STEP_MS = 135;

function playTone(context: AudioContext, frequency: number, startAt: number, duration: number, volume: number) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const endAt = startAt + duration;

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, endAt);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(endAt);
}

const oppositeDirection: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

function createFood(snake: Point[]): Point {
  let food: Point;
  do {
    food = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (snake.some((part) => part.x === food.x && part.y === food.y));
  return food;
}

function createGame(direction: Direction = 'right'): GameModel {
  const head = { x: 10, y: 10 };
  const offsets: Record<Direction, Point> = {
    up: { x: 0, y: 1 },
    down: { x: 0, y: -1 },
    left: { x: 1, y: 0 },
    right: { x: -1, y: 0 },
  };
  const offset = offsets[direction];
  const snake = [
    head,
    { x: head.x + offset.x, y: head.y + offset.y },
    { x: head.x + offset.x * 2, y: head.y + offset.y * 2 },
  ];

  return { snake, direction, nextDirection: direction, food: createFood(snake), score: 0 };
}

function getAttractPath(): Point[] {
  const path: Point[] = [];
  for (let x = 4; x <= 15; x += 1) path.push({ x, y: 5 });
  for (let y = 6; y <= 14; y += 1) path.push({ x: 15, y });
  for (let x = 14; x >= 4; x -= 1) path.push({ x, y: 14 });
  for (let y = 13; y >= 6; y -= 1) path.push({ x: 4, y });
  return path;
}

const attractPath = getAttractPath();

function drawBoard(ctx: CanvasRenderingContext2D, model: GameModel, demoFrame: number) {
  const boardSize = GRID_SIZE * CELL_SIZE;
  ctx.clearRect(0, 0, boardSize, boardSize);
  ctx.fillStyle = '#9bbc0f';
  ctx.fillRect(0, 0, boardSize, boardSize);

  ctx.strokeStyle = 'rgba(15, 56, 15, 0.12)';
  ctx.lineWidth = 1;
  for (let index = 0; index <= GRID_SIZE; index += 1) {
    const position = index * CELL_SIZE + 0.5;
    ctx.beginPath();
    ctx.moveTo(position, 0);
    ctx.lineTo(position, boardSize);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, position);
    ctx.lineTo(boardSize, position);
    ctx.stroke();
  }

  const snake = model.snake;
  const food = model.food;
  if (demoFrame >= 0) {
    const headIndex = demoFrame % attractPath.length;
    for (let part = 0; part < 8; part += 1) {
      snake[part] = attractPath[(headIndex - part + attractPath.length) % attractPath.length];
    }
    food.x = 12;
    food.y = 8;
  }

  ctx.fillStyle = '#306230';
  ctx.fillRect(food.x * CELL_SIZE + 3, food.y * CELL_SIZE + 3, CELL_SIZE - 6, CELL_SIZE - 6);

  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? '#0f380f' : index % 2 === 0 ? '#306230' : '#4f772f';
    ctx.fillRect(part.x * CELL_SIZE + 1, part.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
  });

  const head = snake[0];
  ctx.fillStyle = '#9bbc0f';
  const eyePoints: Point[] = model.direction === 'up'
    ? [{ x: 5, y: 5 }, { x: 10, y: 5 }]
    : model.direction === 'down'
      ? [{ x: 5, y: 10 }, { x: 10, y: 10 }]
      : model.direction === 'left'
        ? [{ x: 5, y: 5 }, { x: 5, y: 10 }]
        : [{ x: 10, y: 5 }, { x: 10, y: 10 }];
  eyePoints.forEach((eye) => ctx.fillRect(head.x * CELL_SIZE + eye.x, head.y * CELL_SIZE + eye.y, 2, 2));
}

export default function SnakeArcade() {
  const cabinetRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modelRef = useRef<GameModel>(createGame());
  const attractModelRef = useRef<GameModel>(createGame());
  const modeRef = useRef<GameMode>('attract');
  const [mode, setMode] = useState<GameMode>('attract');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const highScoreRef = useRef(0);
  const audioContextRef = useRef<AudioContext | null>(null);

  const enableAudio = () => {
    if (!('AudioContext' in window)) return null;
    audioContextRef.current ??= new AudioContext();
    if (audioContextRef.current.state === 'suspended') {
      void audioContextRef.current.resume().catch(() => {});
    }
    return audioContextRef.current;
  };

  const playFoodSound = () => {
    const context = audioContextRef.current;
    if (!context || context.state !== 'running') return;
    const now = context.currentTime;
    playTone(context, 660, now, 0.09, 0.035);
    playTone(context, 790, now + 0.045, 0.075, 0.022);
  };

  const playGameOverSound = () => {
    const context = audioContextRef.current;
    if (!context || context.state !== 'running') return;
    const now = context.currentTime;
    [392, 330, 262].forEach((frequency, index) => {
      playTone(context, frequency, now + index * 0.14, 0.12, 0.035);
    });
  };

  const changeMode = (nextMode: GameMode) => {
    modeRef.current = nextMode;
    setMode(nextMode);
  };

  const startGame = (direction: Direction = 'right') => {
    enableAudio();
    modelRef.current = createGame(direction);
    setScore(0);
    changeMode('playing');
    cabinetRef.current?.focus({ preventScroll: true });
  };

  const changeDirection = (direction: Direction) => {
    const game = modelRef.current;
    if (oppositeDirection[game.direction] !== direction) game.nextDirection = direction;
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const directionByKey: Record<string, Direction> = {
      ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
      w: 'up', s: 'down', a: 'left', d: 'right',
    };
    const requestedDirection = directionByKey[event.key];

    if (requestedDirection) {
      event.preventDefault();
      if (modeRef.current === 'attract' || modeRef.current === 'gameover') {
        startGame(requestedDirection);
      } else if (modeRef.current === 'paused') {
        changeDirection(requestedDirection);
        changeMode('playing');
      } else {
        changeDirection(requestedDirection);
      }
      return;
    }

    if (event.key === ' ' || event.key === 'Enter' || event.key.toLowerCase() === 'p') {
      event.preventDefault();
      if (modeRef.current === 'playing') changeMode('paused');
      else if (modeRef.current === 'paused') changeMode('playing');
      else startGame();
    }
  };

  useEffect(() => {
    try {
      const storedScore = Number(window.localStorage.getItem('owais-snake-high-score') ?? 0);
      highScoreRef.current = Number.isFinite(storedScore) ? storedScore : 0;
      setHighScore(highScoreRef.current);
    } catch {
      highScoreRef.current = 0;
    }
  }, []);

  useEffect(() => {
    let animationFrame = 0;
    let previousTime = 0;
    let accumulator = 0;
    let demoFrame = 0;
    let lastDemoStep = 0;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const animate = (time: number) => {
      if (previousTime === 0) previousTime = time;
      const elapsed = Math.min(time - previousTime, 100);
      previousTime = time;

      if (modeRef.current === 'playing') {
        accumulator += elapsed;
        if (accumulator >= STEP_MS) {
          accumulator %= STEP_MS;
          const game = modelRef.current;
          game.direction = game.nextDirection;
          const vector: Record<Direction, Point> = {
            up: { x: 0, y: -1 },
            down: { x: 0, y: 1 },
            left: { x: -1, y: 0 },
            right: { x: 1, y: 0 },
          };
          const movement = vector[game.direction];
          const head = { x: game.snake[0].x + movement.x, y: game.snake[0].y + movement.y };
          const eating = head.x === game.food.x && head.y === game.food.y;
          const bodyToCheck = eating ? game.snake : game.snake.slice(0, -1);
          const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID_SIZE || head.y >= GRID_SIZE;
          const hitSelf = bodyToCheck.some((part) => part.x === head.x && part.y === head.y);

          if (hitWall || hitSelf) {
            playGameOverSound();
            changeMode('gameover');
          } else {
            game.snake.unshift(head);
            if (eating) {
              playFoodSound();
              game.score += 10;
              game.food = createFood(game.snake);
              setScore(game.score);
              if (game.score > highScoreRef.current) {
                highScoreRef.current = game.score;
                setHighScore(game.score);
                try { window.localStorage.setItem('owais-snake-high-score', String(game.score)); } catch {}
              }
            } else {
              game.snake.pop();
            }
          }
        }
      } else {
        accumulator = 0;
      }

      if (modeRef.current === 'attract' && !reduceMotion && time - lastDemoStep >= 115) {
        demoFrame += 1;
        lastDemoStep = time;
      }

      const canvas = canvasRef.current;
      const context = canvas?.getContext('2d');
      if (canvas && context) {
        const game = modeRef.current === 'attract' ? attractModelRef.current : modelRef.current;
        drawBoard(context, game, modeRef.current === 'attract' ? demoFrame : -1);
      }

      animationFrame = window.requestAnimationFrame(animate);
    };

    animationFrame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(animationFrame);
  }, []);

  const actionLabel = mode === 'playing' ? 'Pause' : mode === 'paused' ? 'Resume' : mode === 'gameover' ? 'Play again' : 'Start game';
  const statusText = mode === 'playing'
    ? `Playing. Score ${score}.`
    : mode === 'paused'
      ? `Paused at ${score} points.`
      : mode === 'gameover'
        ? `Game over. Score ${score}.`
        : 'Attract screen. Press start or an arrow key to play.';

  const handleMainAction = () => {
    if (mode === 'playing') changeMode('paused');
    else if (mode === 'paused') changeMode('playing');
    else startGame();
  };

  const handleDirectionClick = (direction: Direction) => {
    if (mode === 'attract' || mode === 'gameover') startGame(direction);
    else if (mode === 'paused') {
      changeDirection(direction);
      changeMode('playing');
    } else changeDirection(direction);
    cabinetRef.current?.focus({ preventScroll: true });
  };

  return (
    <div
      ref={cabinetRef}
      className="snake-arcade"
      tabIndex={0}
      role="group"
      aria-label="Pixel Snake arcade. Focus here and use the arrow keys to play."
      onKeyDown={handleKeyDown}
    >
      <div className="arcade-top-edge" aria-hidden="true">
        <span className="arcade-power-label">POWER</span>
        <span className="arcade-power-track"><i /></span>
        <span className="arcade-top-groove arcade-top-groove-one" />
        <span className="arcade-top-groove arcade-top-groove-two" />
      </div>

      <div className="arcade-bezel">
        <div className="arcade-screen-topline">
          <span>1UP <b>{String(score).padStart(5, '0')}</b></span>
          <span>HI <b>{String(highScore).padStart(5, '0')}</b></span>
        </div>
        <div className="arcade-screen">
          <canvas ref={canvasRef} width={GRID_SIZE * CELL_SIZE} height={GRID_SIZE * CELL_SIZE} aria-label="Snake game board" />
          {mode !== 'playing' && (
            <div className={`arcade-screen-message arcade-screen-message-${mode}`}>
              <span>{mode === 'attract' ? 'PRESS START' : mode === 'paused' ? 'PAUSED' : mode === 'gameover' ? 'GAME OVER' : ''}</span>
              {mode === 'attract' && <small>ARROWS OR BUTTON</small>}
              {mode === 'gameover' && <small>SCORE {String(score).padStart(5, '0')}</small>}
            </div>
          )}
        </div>
        <div className="arcade-screen-footer">
          <span>● READY</span><span>ARROWS / WASD</span>
        </div>
      </div>

      <div className="arcade-control-deck">
        <div className="arcade-dpad" role="group" aria-label="Snake direction controls">
          <span className="arcade-dpad-spacer" />
          <button type="button" aria-label="Move up" onClick={() => handleDirectionClick('up')}>↑</button>
          <span className="arcade-dpad-spacer" />
          <button type="button" aria-label="Move left" onClick={() => handleDirectionClick('left')}>←</button>
          <span className="arcade-dpad-center" aria-hidden="true">✦</span>
          <button type="button" aria-label="Move right" onClick={() => handleDirectionClick('right')}>→</button>
          <span className="arcade-dpad-spacer" />
          <button type="button" aria-label="Move down" onClick={() => handleDirectionClick('down')}>↓</button>
          <span className="arcade-dpad-spacer" />
        </div>
        <div className="arcade-face-controls" role="group" aria-label="Game buttons">
          <div className="arcade-face-button-wrap arcade-face-button-b">
            <button
              className="arcade-face-button"
              type="button"
              aria-label="B button: pause or resume"
              onClick={() => {
                if (mode === 'playing') changeMode('paused');
                else if (mode === 'paused') changeMode('playing');
              }}
            >B</button>
            <span>B</span>
          </div>
          <div className="arcade-face-button-wrap arcade-face-button-a">
            <button className="arcade-face-button" type="button" aria-label={`A button: ${actionLabel.toLowerCase()}`} onClick={handleMainAction}>A</button>
            <span>A</span>
          </div>
        </div>
      </div>

      <div className="arcade-lower-controls">
        <div className="arcade-system-button arcade-select-button"><i /><span>SELECT</span></div>
        <button className="arcade-system-button arcade-start-button" type="button" onClick={handleMainAction} aria-label={actionLabel}>
          <i /><span>START</span>
        </button>
        <div className="arcade-speaker" aria-label="Speaker grille" role="img">
          {Array.from({ length: 7 }, (_, index) => <i key={index} />)}
        </div>
      </div>

      <div className="arcade-base-label"><span>OWAIS RAZA</span><span>HANDHELD SNAKE · 01</span></div>
      <span className="arcade-sr-only" aria-live="polite">{statusText}</span>
    </div>
  );
}
