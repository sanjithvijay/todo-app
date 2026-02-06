import { describe, it, expect } from "vitest";
import { validateCreateTodo, validateUpdateTodo } from "../../src/lib/validation";

describe("validateCreateTodo", () => {
  it("passes with valid input", () => {
    const errors = validateCreateTodo({ title: "Buy groceries" });
    expect(errors).toHaveLength(0);
  });

  it("fails when title is empty", () => {
    const errors = validateCreateTodo({ title: "" });
    expect(errors).toHaveLength(1);
    expect(errors[0].field).toBe("title");
  });

  it("fails when title is whitespace only", () => {
    const errors = validateCreateTodo({ title: "   " });
    expect(errors).toHaveLength(1);
    expect(errors[0].field).toBe("title");
  });

  it("fails when title exceeds 200 characters", () => {
    const errors = validateCreateTodo({ title: "a".repeat(201) });
    expect(errors).toHaveLength(1);
    expect(errors[0].field).toBe("title");
  });

  it("passes with title of exactly 200 characters", () => {
    const errors = validateCreateTodo({ title: "a".repeat(200) });
    expect(errors).toHaveLength(0);
  });

  it("fails when description exceeds 2000 characters", () => {
    const errors = validateCreateTodo({
      title: "Test",
      description: "a".repeat(2001),
    });
    expect(errors).toHaveLength(1);
    expect(errors[0].field).toBe("description");
  });

  it("fails with invalid priority", () => {
    const errors = validateCreateTodo({
      title: "Test",
      priority: "URGENT" as any,
    });
    expect(errors).toHaveLength(1);
    expect(errors[0].field).toBe("priority");
  });

  it("passes with valid priority values", () => {
    for (const priority of ["LOW", "MEDIUM", "HIGH"] as const) {
      const errors = validateCreateTodo({ title: "Test", priority });
      expect(errors).toHaveLength(0);
    }
  });

  it("fails with invalid date", () => {
    const errors = validateCreateTodo({
      title: "Test",
      due_date: "not-a-date",
    });
    expect(errors).toHaveLength(1);
    expect(errors[0].field).toBe("due_date");
  });

  it("passes with null due_date", () => {
    const errors = validateCreateTodo({ title: "Test", due_date: null });
    expect(errors).toHaveLength(0);
  });

  it("returns multiple errors at once", () => {
    const errors = validateCreateTodo({
      title: "",
      description: "a".repeat(2001),
      priority: "INVALID" as any,
    });
    expect(errors.length).toBeGreaterThanOrEqual(3);
  });
});

describe("validateUpdateTodo", () => {
  it("passes with empty input (no fields to update)", () => {
    const errors = validateUpdateTodo({});
    expect(errors).toHaveLength(0);
  });

  it("fails when title is empty string", () => {
    const errors = validateUpdateTodo({ title: "" });
    expect(errors).toHaveLength(1);
    expect(errors[0].field).toBe("title");
  });

  it("fails with invalid status", () => {
    const errors = validateUpdateTodo({ status: "ARCHIVED" as any });
    expect(errors).toHaveLength(1);
    expect(errors[0].field).toBe("status");
  });

  it("passes with valid status values", () => {
    for (const status of ["PENDING", "COMPLETED"] as const) {
      const errors = validateUpdateTodo({ status });
      expect(errors).toHaveLength(0);
    }
  });
});
