import { useEffect, useRef, useState } from "react";

type Point = { x: number; y: number };

const CELL_SIZE = 20;
const WIDTH = 20;
const HEIGHT = 20;
const INITIAL_SPEED = 200;

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [snake, setSnake] = useState<Point[]>([
    { x: 5, y: 5 },
    { x: 4, y: 5 },
    { x: 3, y: 5 }
  ]);
  const [food, setFood] = useState<Point>({ x: 10, y: 8 });
  const [direction, setDirection] = useState<"UP" | "DOWN" | "LEFT" | "RIGHT">("RIGHT");
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const randomFood = (): Point => {
    return { x: Math.floor(Math.random() * WIDTH), y: Math.floor(Math.random() * HEIGHT) };
  };

  // 键盘控制
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" && direction !== "DOWN") setDirection("UP");
      if (e.key === "ArrowDown" && direction !== "UP") setDirection("DOWN");
      if (e.key === "ArrowLeft" && direction !== "RIGHT") setDirection("LEFT");
      if (e.key === "ArrowRight" && direction !== "LEFT") setDirection("RIGHT");
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [direction]);

  // 游戏循环
  useEffect(() => {
    if (isGameOver) return;

    const interval = setInterval(() => {
      setSnake((prev) => {
        const newSnake = [...prev];
        const head = { ...newSnake[0] };

        if (direction === "UP") head.y -= 1;
        if (direction === "DOWN") head.y += 1;
        if (direction === "LEFT") head.x -= 1;
        if (direction === "RIGHT") head.x += 1;

        // 撞墙
        if (head.x < 0 || head.y < 0 || head.x >= WIDTH || head.y >= HEIGHT) {
          setIsGameOver(true);
          setHighScore((prev) => Math.max(prev, score));
          return prev;
        }

        // 撞自己
        if (newSnake.some((p) => p.x === head.x && p.y === head.y)) {
          setIsGameOver(true);
          setHighScore((prev) => Math.max(prev, score));
          return prev;
        }

        newSnake.unshift(head);

        // 吃食物
        if (head.x === food.x && head.y === food.y) {
          setScore((prev) => prev + 1);
          setFood(randomFood());

          // 每吃 3 个食物加快速度
          setSpeed((prev) => Math.max(50, prev - 5));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [direction, food, isGameOver, speed, score]);

  // 渲染画布
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, WIDTH * CELL_SIZE, HEIGHT * CELL_SIZE);

    ctx.fillStyle = "green";
    snake.forEach((p) => ctx.fillRect(p.x * CELL_SIZE, p.y * CELL_SIZE, CELL_SIZE, CELL_SIZE));

    ctx.fillStyle = "red";
    ctx.fillRect(food.x * CELL_SIZE, food.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
  }, [snake, food]);

  const resetGame = () => {
    setSnake([
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 }
    ]);
    setFood(randomFood());
    setDirection("RIGHT");
    setIsGameOver(false);
    setScore(0);
    setSpeed(INITIAL_SPEED);
  };

  return (
    <div style={{ textAlign: "center", marginTop: 20 }}>
      <h1>🐍 贪吃蛇游戏</h1>
      <div>
        <strong>分数: {score}</strong> | <strong>最高分: {highScore}</strong>
      </div>
      {isGameOver && <h2 style={{ color: "red" }}>游戏结束！</h2>}
      <canvas
        ref={canvasRef}
        width={WIDTH * CELL_SIZE}
        height={HEIGHT * CELL_SIZE}
        style={{ border: "2px solid black", background: "#eee", marginTop: 10 }}
      />
      <div style={{ marginTop: 20 }}>
        <button onClick={resetGame}>重新开始</button>
      </div>
    </div>
  );
}
