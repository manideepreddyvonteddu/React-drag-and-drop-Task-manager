import React, { useState, useRef } from "react";
import Draggable from "react-draggable";

const TASK_WIDTH = 140;
const TASK_HEIGHT = 60;
const STEP = 160;

function isOverlapping(rect1, rect2) {
  return !(
    rect1.right < rect2.left ||
    rect1.left > rect2.right ||
    rect1.bottom < rect2.top ||
    rect1.top > rect2.bottom
  );
}

function isOverlappingAny(newRect, tasks) {
  return tasks.some(({ x, y }) => {
    const existingRect = {
      left: x,
      right: x + TASK_WIDTH,
      top: y,
      bottom: y + TASK_HEIGHT,
    };
    return isOverlapping(newRect, existingRect);
  });
}

const findFreePosition = (tasks) => {
  let x = 0;
  let y = 0;
  while (
    isOverlappingAny(
      { left: x, right: x + TASK_WIDTH, top: y, bottom: y + TASK_HEIGHT },
      tasks
    )
  ) {
    x += STEP;
  }
  return { x, y };
};

 const TaskManager = () => {
  const containerRef = useRef(null);

  const [tasks, setTasks] = useState([
    { id: "1", content: "Design", x: 0, y: 0 },
    { id: "2", content: "Development", x: 150, y: 0 },
    { id: "3", content: "Testing", x: 350, y: 0 },
  ]);
  const [taskInput, setTaskInput] = useState("");

  const originalPositions = useRef(tasks.map(({ x, y }) => ({ x, y })));

  const onStop = (e, data, index) => {
    const newPos = { x: data.x, y: data.y };
    const draggedElem = document.getElementById(`task-${tasks[index].id}`)
    if(!draggedElem) return;
    const taskRect = draggedElem.getBoundingClientRect();

    let overlap = false;
    tasks.forEach((task, i) => {
      if (i === index) return;

      const otherElem = document.getElementById(`task-${task.id}`);
      if (!otherElem) return;
      const otherRect = otherElem.getBoundingClientRect();

      if (isOverlapping(taskRect, otherRect)) {
        overlap = true;
      }
    });

    if (overlap) {
      setTasks((prev) =>
        prev.map((task, i) =>
          i === index
            ? { ...task, x: originalPositions.current[i].x, y: originalPositions.current[i].y }
            : task
        )
      );
    } else {
      setTasks((prev) =>
        prev.map((task, i) => (i === index ? { ...task, x: newPos.x, y: newPos.y } : task))
      );
      originalPositions.current[index] = newPos;
    }
  };

  const addTask = () => {
    const trimmed = taskInput.trim();
    if (!trimmed) return;

    const { x, y } = findFreePosition(tasks);

    const newTask = {
      id: Date.now().toString(),
      content: trimmed,
      x,
      y,
    };

    setTasks((prev) => [...prev, newTask]);
    originalPositions.current.push({ x, y });
    setTaskInput("");
  };


  const deleteTask = (id) => {
    setTasks((prev) => {
      const idx = prev.findIndex((t) => t.id === id);
      if (idx > -1) {
        originalPositions.current.splice(idx, 1);
      }
      return prev.filter((task) => task.id !== id);
    });
  };

  return (
    <div>
      <div className="tak_input">
        <input
          type="text"
          placeholder="Add a new task"
          value={taskInput}
          onChange={(e) => setTaskInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") addTask();
          }}
          style={{ padding: 8, width: 250, marginRight: 8 }}
        />
        <button onClick={addTask} style={{ padding: "8px 16px" }}>
          Add Task
        </button>
      </div>

      <div
        ref={containerRef}
       className="taskbar"
      >
        {tasks.map(({ id, content, x, y }, index) => (
          <Draggable
            key={id}
            position={{ x, y }}
            onStop={(e, data) => onStop(e, data, index)}
            bounds="parent"
          >
            <div
              id={`task-${id}`}
              style={{
                background: "white",
                border: "1px solid #aaa",
                borderRadius: 6,
                padding: 12,
                boxSizing: "border-box",
                userSelect: "none",
                position: "absolute",
                cursor: "move",
                boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span>{content}</span>
              <button
                onClick={() => deleteTask(id)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "red",
                  fontWeight: "bold",
                  cursor: "pointer",
                  fontSize: 18,
                  lineHeight: 1,
                  marginLeft: 10,
                }}
                aria-label={`Delete task ${content}`}
              >
                ×
              </button>
            </div>
          </Draggable>
        ))}
      </div>
    </div>
  );
}


export default TaskManager;