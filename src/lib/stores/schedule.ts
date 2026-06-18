import { DomainError } from "@/lib/domain-error";

export type StoreScheduleRule = {
  id?: string;
  weekday: number;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
};

const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function timeToMinutes(value: string) {
  if (!timePattern.test(value)) {
    throw new DomainError("VALIDATION_ERROR", "Horario deve estar no formato HH:mm.");
  }

  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

export function validateSchedule(input: StoreScheduleRule) {
  if (!Number.isInteger(input.weekday) || input.weekday < 0 || input.weekday > 6) {
    throw new DomainError("VALIDATION_ERROR", "Dia da semana invalido.");
  }

  if (input.isClosed) {
    return true;
  }

  const open = timeToMinutes(input.openTime);
  const close = timeToMinutes(input.closeTime);

  if (open >= close) {
    throw new DomainError("VALIDATION_ERROR", "Horario de abertura deve ser antes do fechamento.");
  }

  return true;
}

export function validateScheduleIntervals(inputs: StoreScheduleRule[]) {
  for (const input of inputs) {
    validateSchedule(input);
  }

  const openIntervals = inputs
    .filter((input) => !input.isClosed)
    .map((input) => ({
      ...input,
      open: timeToMinutes(input.openTime),
      close: timeToMinutes(input.closeTime),
    }))
    .sort((left, right) => left.weekday - right.weekday || left.open - right.open);

  for (let index = 1; index < openIntervals.length; index += 1) {
    const previous = openIntervals[index - 1];
    const current = openIntervals[index];

    if (previous.weekday === current.weekday && current.open < previous.close) {
      throw new DomainError("VALIDATION_ERROR", "Horarios do mesmo dia nao podem se sobrepor.");
    }
  }

  return true;
}

export function isStoreWithinSchedule(schedules: StoreScheduleRule[], now = new Date()) {
  const weekday = now.getDay();
  const schedulesForDay = schedules.filter((item) => item.weekday === weekday && !item.isClosed);

  if (schedulesForDay.length === 0) {
    return false;
  }

  const current = now.getHours() * 60 + now.getMinutes();
  return schedulesForDay.some((schedule) => current >= timeToMinutes(schedule.openTime) && current < timeToMinutes(schedule.closeTime));
}

export function getStoreOperationalStatus(input: {
  status: "PENDING" | "ACTIVE" | "SUSPENDED";
  manualOpen: boolean;
  schedules: StoreScheduleRule[];
  now?: Date;
}) {
  if (input.status !== "ACTIVE") {
    return { canReceiveOrders: false, reason: "Loja inativa ou suspensa." };
  }

  if (!input.manualOpen) {
    return { canReceiveOrders: false, reason: "Fechada manualmente." };
  }

  if (!isStoreWithinSchedule(input.schedules, input.now)) {
    return { canReceiveOrders: false, reason: "Fora do horario cadastrado." };
  }

  return { canReceiveOrders: true, reason: "Aberta agora." };
}
