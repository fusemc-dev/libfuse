import { None, Some } from "./option";

export type Alnum = Alpha | Digit;
export type Alpha = | "a" | "b" | "c" | "d" | "e"
                    | "f" | "g" | "h" | "i" | "j"
                    | "k" | "l" | "m" | "n" | "o"
                    | "p" | "q" | "r" | "s" | "t"
                    | "u" | "v" | "w" | "x" | "y"
                    | "z" | "A" | "B" | "C" | "D"
                    | "E" | "F" | "G" | "H" | "I"
                    | "J" | "K" | "L" | "M" | "N"
                    | "O" | "P" | "Q" | "R" | "S"
                    | "T" | "U" | "V" | "W" | "X"
                    | "Y" | "Z";
export type Digit = | "0" | "1" | "2" | "3" | "4"
                    | "5" | "6" | "7" | "8" | "9";
export type Whitespace = " " | "\t" | "\n" | "\r";

// Trim the leading whitespace
// from the given 'Source'.
// ---
// @since 0.1.0
export type TrimLeading<Source extends string>
    = Source extends `${Whitespace}${infer Tail}`
        ? TrimLeading<Tail>
        : Source;
// Trim the trailing whitespace
// from the given 'Source'.
// ---
// @since 0.1.0
export type TrimTrailing<Source extends string>
    = Source extends `${infer Head}${Whitespace}`
        ? TrimTrailing<Head>
        : Source;
// Read an identifier from
// the given 'Source'.
// ---
// An identifier is a sequence
// of one or more characters, 
// defined by the 'Permitted'
// parameter.
//
// @since 0.1.0
export type ReadIdentifier<Source    extends string,
                           Permitted extends string = Alnum | '_'>
    = Source extends `${Permitted}${string}`
        ? Some<Kleene<Source, Permitted>>
        : None;
// Read a sequence of consecutive
// 'Permitted' characters from the
// given source.
// ---
// @since 0.1.0
type Kleene<Source    extends string,
            Permitted extends string,
            Buffer    extends string = "">
    = Source extends `${infer Head}${infer Tail}`
        ? Head extends Permitted
            ? Kleene<Tail, Permitted, `${Buffer}${Head}`>
            : [Buffer, Source]
        : [Buffer, ""];

// Read a quoted string from
// the given 'Source'.
// ---
// @since 0.1.0
export type ReadString<Source extends string>
    = Source extends `${'"'}${infer Tail}`
        ? ReadContent<Tail, "">
        : None;

type ReadContent<Source extends string,
                 Buffer extends string = "">
    = Source extends `${infer Head}${infer Tail}`
        ? Head extends '"'
            ? Some<[Buffer, Tail]>
        : Head extends '\\'
            ? Tail extends `${infer Escape}${infer Tail}`
                ? Escape extends '"'
                    ? ReadContent<Tail, `${Buffer}${'"'}`>
                : Escape extends "n"
                    ? ReadContent<Tail, `${Buffer}${'\n'}`>
                : Escape extends "r"
                    ? ReadContent<Tail, `${Buffer}${'\r'}`>
                : Escape extends "t"
                    ? ReadContent<Tail, `${Buffer}${'\t'}`>
                : Escape extends "b"
                    ? ReadContent<Tail, `${Buffer}${'\b'}`>
                : Escape extends "\\"
                    ? ReadContent<Tail, `${Buffer}${'\\'}`>
                    : None
                : None
            : ReadContent<Tail, `${Buffer}${Head}`>
        : None;

export type ReadInteger<Source extends string> =
    Source extends `${infer Head}${infer Tail}`
        ? Head extends "+" | "-"
            ? Tail extends `${Digit}${string}`
                ? // A pretty unexpected way to use the buffer!
                  Some<Kleene<Tail, Digit, Head>>
                : None
            : Head extends Digit
              ? Some<Kleene<Source, Digit, "">>
              : None
        : None;

export type ReadFloat<Source extends string> =
    Source extends `${infer Head}${infer Tail}`
        ? Head extends "+" | "-"
            ? Tail extends `${Digit}${string}`
                ? ReadUnsignedFloat<Tail, Head>
                : None
            : Head extends Digit
              ? ReadUnsignedFloat<Source>
              : None
        : None;

type ReadUnsignedFloat<
    Source   extends string,
    Buffer   extends string  = "",
    Decimal  extends boolean = false,
    Exponent extends boolean = false,
> = Source extends `${infer Head}${infer Tail}`
    ? Head extends "."
        ? Tail extends `${Digit}${string}`
            ? Decimal extends false
                ? ReadUnsignedFloat<
                      Tail,
                      `${Buffer}${Head}`,
                      true,
                      Exponent
                  >
                : Some<[Buffer, Source]>
            : Some<[Buffer, Source]>
        : Head extends "e" | "E"
          ? Tail extends `${Digit}${string}`
              ? Exponent extends false
                  ? ReadUnsignedFloat<Tail, `${Buffer}${Head}`, true, true>
                  : None
              : Tail extends `${infer Sign extends "+" | "-"}${infer Tail}`
                ? Tail extends `${Digit}${string}`
                    ? Exponent extends false
                        ? ReadUnsignedFloat<
                              Tail,
                              `${Buffer}${Head}${Sign}`,
                              true,
                              true
                          >
                        : Some<[Buffer, Source]>
                    : Some<[Buffer, Source]>
                : Some<[Buffer, Source]>
          : Head extends Digit
            ? ReadUnsignedFloat<
                  Tail,
                  `${Buffer}${Head}`,
                  Decimal,
                  Exponent
              >
            : Some<[Buffer, Source]>
    : Some<[Buffer, ""]>;
