// Names are spelled out because minifiers rename classes, which would make logs read "a: ...".
export class NepaliDateError extends Error {
  override name = "NepaliDateError";
}

export class InvalidDateError extends NepaliDateError {
  override name = "InvalidDateError";
  readonly calendar: string;
  constructor(message: string, calendar = "unknown") {
    super(message);
    this.calendar = calendar;
  }
}

export class UnsupportedDateRangeError extends InvalidDateError {
  override name = "UnsupportedDateRangeError";
}
export class InvalidFormatError extends NepaliDateError {
  override name = "InvalidFormatError";
}
export class InvalidCalendarError extends NepaliDateError {
  override name = "InvalidCalendarError";
}
export class InvalidDateRangeError extends NepaliDateError {
  override name = "InvalidDateRangeError";
}
