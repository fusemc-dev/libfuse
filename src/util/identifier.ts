import { Digit, IsLiteral, LowerLetter } from "../util";
import { Some, None } from "../option";
import { Serialize, Standardized } from "../serialization";

export abstract class Identifier implements Iterable<string>, Standardized {
    declare readonly namespace: string;
    declare readonly path: string;

    private constructor() {}

    abstract matches<T extends string>(other: ValidateIdentifier<T>): boolean;
    abstract toString(): string;
    abstract [Symbol.iterator](): IterableIterator<string>;
    abstract [Serialize](): never;
}

export type ValidateIdentifier<Source extends string> =
    | (IsLiteral<Source> extends true
          ? ParseIdentifier<Source> extends Some<infer _>
              ? Source
              : never
          : string)
    | Identifier;

export type Lenient<Source extends string> =
    ParseIdentifier<Source> extends Some<
        [infer Namespace extends string, infer Path extends string]
    >
        ? Namespace extends "minecraft"
            ? `${Namespace}:${Path}` | `${Path}`
            : `${Namespace}:${Path}`
        : never;

export type NormalizeIdentifier<Source extends string> =
    ParseIdentifier<Source> extends Some<
        [infer Namespace extends string, infer Path extends string]
    >
        ? Some<`${Namespace}:${Path}`>
        : None;

export type ParseIdentifier<Source extends string> =
    ParseNamespace<Source> extends Some<
        [infer Namespace, infer Path extends string]
    >
        ? ParsePath<Path> extends Some<infer _ extends string>
            ? Some<[Namespace, Path]>
            : None
        : None;

type ParseNamespace<
    Source extends string,
    Buffer extends string = "",
> = Source extends `${infer Head}${infer Tail}`
    ? Head extends ":"
        ? Some<[Buffer, Tail]>
        : Head extends "/"
          ? Some<["minecraft", `${Buffer}/${Tail}`]>
          : Head extends LowerLetter | Digit | "_" | "-"
            ? ParseNamespace<Tail, `${Buffer}${Head}`>
            : None
    : Some<["minecraft", Buffer]>;

type ParsePath<
    Source extends string,
    Buffer extends string = "",
    Segment extends string = "",
> = Source extends `${infer Head}${infer Rest}`
    ? Head extends "/"
        ? Segment extends ""
            ? None
            : ParsePath<Rest, `${Buffer}${Head}`, "">
        : Head extends LowerLetter | Digit | "_" | "-"
          ? ParsePath<Rest, `${Buffer}${Head}`, `${Segment}${Head}`>
          : None
    : Segment extends ""
      ? None
      : Some<Buffer>;
