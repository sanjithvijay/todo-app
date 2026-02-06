import type { CreateTodoInput, UpdateTodoInput, Priority, Status } from "./types";

const VALID_PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH"];
const VALID_STATUSES: Status[] = ["PENDING", "COMPLETED"];
const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 2000;

export interface ValidationError {
  field: string;
  message: string;
}

export function validateCreateTodo(
  input: CreateTodoInput
): ValidationError[] {
  const errors: ValidationError[] = [];

  // Title
  if (!input.title || input.title.trim().length === 0) {
    errors.push({ field: "title", message: "Title is required" });
  } else if (input.title.length > MAX_TITLE_LENGTH) {
    errors.push({
      field: "title",
      message: `Title must be ${MAX_TITLE_LENGTH} characters or less`,
    });
  }

  // Description
  if (
    input.description &&
    input.description.length > MAX_DESCRIPTION_LENGTH
  ) {
    errors.push({
      field: "description",
      message: `Description must be ${MAX_DESCRIPTION_LENGTH} characters or less`,
    });
  }

  // Priority
  if (input.priority && !VALID_PRIORITIES.includes(input.priority)) {
    errors.push({
      field: "priority",
      message: `Priority must be one of: ${VALID_PRIORITIES.join(", ")}`,
    });
  }

  // Due date
  if (input.due_date !== undefined && input.due_date !== null) {
    const parsed = new Date(input.due_date);
    if (isNaN(parsed.getTime())) {
      errors.push({ field: "due_date", message: "Invalid date format" });
    }
  }

  return errors;
}

export function validateUpdateTodo(
  input: UpdateTodoInput
): ValidationError[] {
  const errors: ValidationError[] = [];

  // Title (only if provided)
  if (input.title !== undefined) {
    if (input.title.trim().length === 0) {
      errors.push({ field: "title", message: "Title cannot be empty" });
    } else if (input.title.length > MAX_TITLE_LENGTH) {
      errors.push({
        field: "title",
        message: `Title must be ${MAX_TITLE_LENGTH} characters or less`,
      });
    }
  }

  // Description
  if (
    input.description !== undefined &&
    input.description.length > MAX_DESCRIPTION_LENGTH
  ) {
    errors.push({
      field: "description",
      message: `Description must be ${MAX_DESCRIPTION_LENGTH} characters or less`,
    });
  }

  // Priority
  if (input.priority && !VALID_PRIORITIES.includes(input.priority)) {
    errors.push({
      field: "priority",
      message: `Priority must be one of: ${VALID_PRIORITIES.join(", ")}`,
    });
  }

  // Status
  if (input.status && !VALID_STATUSES.includes(input.status)) {
    errors.push({
      field: "status",
      message: `Status must be one of: ${VALID_STATUSES.join(", ")}`,
    });
  }

  // Due date
  if (input.due_date !== undefined && input.due_date !== null) {
    const parsed = new Date(input.due_date);
    if (isNaN(parsed.getTime())) {
      errors.push({ field: "due_date", message: "Invalid date format" });
    }
  }

  return errors;
}
