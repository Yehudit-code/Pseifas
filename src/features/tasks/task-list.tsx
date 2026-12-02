"use client";

import { useRef, useState, useTransition } from "react";
import { Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { createTask, deleteTask, toggleTask } from "@/features/tasks/actions";
import { sortTasks } from "@/features/tasks/sort";
import type { TaskItem } from "@/features/tasks/types";
import { cn } from "@/lib/utils";

export function TaskList({
  proposalId,
  tasks,
  error,
}: {
  proposalId: string;
  tasks: TaskItem[];
  error: string | null;
}) {
  const [items, setItems] = useState(() => sortTasks(tasks));
  const [incoming, setIncoming] = useState(tasks);
  const [title, setTitle] = useState("");
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set());
  const inflight = useRef(new Set<string>());
  const [adding, startAdd] = useTransition();

  if (incoming !== tasks) {
    setIncoming(tasks);
    setItems(sortTasks(tasks));
  }

  function track(id: string, active: boolean) {
    if (active) {
      inflight.current.add(id);
    } else {
      inflight.current.delete(id);
    }
    setPendingIds(new Set(inflight.current));
  }

  function addTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (adding) {
      return;
    }
    const value = title.trim();
    if (!value) {
      toast.error("יש להזין תוכן לבירור או למשימה");
      return;
    }

    startAdd(async () => {
      const result = await createTask(proposalId, value);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setTitle("");
      if (result.message) {
        toast.success(result.message);
      }
    });
  }

  function changeTask(task: TaskItem, isCompleted: boolean) {
    if (inflight.current.has(task.id) || task.is_completed === isCompleted) {
      return;
    }
    track(task.id, true);
    setItems((current) =>
      sortTasks(
        current.map((item) =>
          item.id === task.id ? { ...item, is_completed: isCompleted } : item,
        ),
      ),
    );

    void toggleTask(task.id, isCompleted, proposalId).then((result) => {
      track(task.id, false);
      if (result.error) {
        setItems((current) =>
          sortTasks(
            current.map((item) =>
              item.id === task.id
                ? { ...item, is_completed: !isCompleted }
                : item,
            ),
          ),
        );
        toast.error(result.error);
      }
    });
  }

  function removeTask(taskId: string) {
    if (inflight.current.has(taskId)) {
      return;
    }
    const snapshot = items;
    track(taskId, true);
    setItems((current) => current.filter((item) => item.id !== taskId));

    void deleteTask(taskId, proposalId).then((result) => {
      track(taskId, false);
      if (result.error) {
        setItems(sortTasks(snapshot));
        toast.error(result.error);
        return;
      }
      if (result.message) {
        toast.success(result.message);
      }
    });
  }

  return (
    <section className="flex flex-col gap-4 text-start">
      <div>
        <h2 className="font-heading text-xl font-semibold">בירורים ומשימות</h2>
        <p className="text-sm text-muted-foreground">
          מעקב אחרי בירורים ופעולות להצעה זו
        </p>
      </div>
      <form onSubmit={addTask} className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="בירור או משימה חדשה"
          aria-label="בירור או משימה חדשה"
          maxLength={200}
          disabled={adding}
          className="h-11 flex-1"
        />
        <Button type="submit" className="h-11 sm:min-w-24" disabled={adding}>
          {adding ? "שומר..." : "הוסף"}
        </Button>
      </form>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {items.length > 0 ? (
        <ul className="flex flex-col gap-1 rounded-xl bg-card p-2 ring-1 ring-foreground/10">
          {items.map((task) => {
            const busy = pendingIds.has(task.id);
            const titleId = `${task.id}-title`;
            return (
              <li
                key={task.id}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5"
              >
                <Checkbox
                  checked={task.is_completed}
                  disabled={busy}
                  aria-labelledby={titleId}
                  onCheckedChange={(checked) => changeTask(task, checked)}
                />
                <span
                  id={titleId}
                  className={cn(
                    "min-w-0 flex-1 text-start text-sm",
                    task.is_completed && "text-muted-foreground line-through",
                  )}
                >
                  {task.title}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="מחיקת משימה"
                  disabled={busy}
                  onClick={() => removeTask(task.id)}
                >
                  <Trash2Icon />
                </Button>
              </li>
            );
          })}
        </ul>
      ) : error || adding ? null : (
        <p className="rounded-xl bg-card px-4 py-10 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
          עדיין אין בירורים או משימות להצעה זו
        </p>
      )}
    </section>
  );
}
