import { describe, expect, it } from "vitest";
import { compareDictation, normalizeWords } from "./ladder";

const same = (a: string, b: string) => expect(normalizeWords(a)).toEqual(normalizeWords(b));

describe("normalizeWords numbers", () => {
  it("keeps small numbers as words", () => expect(normalizeWords("rack 12")).toEqual(["rack", "twelve"]));
  it("reads larger numbers as words", () => {
    same("25", "twenty-five");
    same("108", "one hundred eight");
    same("201", "two hundred one");
    same("1,500", "one thousand five hundred");
    same("750", "seven hundred fifty");
  });
  it("reads clock times", () => {
    same("2:30", "two thirty");
    same("10:15", "ten fifteen");
    same("9:00", "nine o'clock");
  });
  it("reads ordinals", () => {
    same("March 15th", "March fifteenth");
    same("the 3rd", "the third");
    same("June 21st", "June twenty first");
  });
  it("matches a typed time against a spoken one", () => {
    expect(compareDictation("The meeting is at 2:30.", "the meeting is at two thirty").score).toBe(1);
    expect(compareDictation("The meeting is at nine o'clock.", "The meeting is at 9:00").score).toBe(1);
  });
});
