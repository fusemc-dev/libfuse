import { Entity, Player } from "../entity/entity";
import { Vec3 } from "../math";
import { None, Some } from "../option";
import {
    Alnum,
    Alpha,
    ReadFloat,
    ReadIdentifier,
    ReadInteger,
    TrimLeading,
    TrimTrailing,
} from "../source";
import { IsLiteral } from "../util";
import { Identifier, ParseIdentifier } from "../util/identifier";
import { Text } from "../util/typography";
import { Server, World } from "../world/server";

// The callee of a command.
// ---
// @since 0.1.0
export abstract class Source {
    declare readonly world: World;
    declare readonly server: Server;
    declare readonly position: Vec3;

    private constructor() {}

    abstract entity(): Entity | undefined;
    abstract player(): Player | undefined;

    abstract sendMessage(message: Text): void;
    abstract sendError(message: Text): void;
}

export abstract class Context {
    // The complete source of the
    // command being completed.
    // ---
    // @since 0.1.0
    declare readonly source: string;

    // The last source argument to the
    // command being completed.
    // ---
    // @since 0.1.0
    declare readonly argument: string;

    private constructor() {}

    // Determine whether the given
    // 'candidate' is a plausible
    // suggestion.
    // ---
    // A suggestion is considered
    // plausible if it begins with
    // the current argument, case-
    // insensitvely.
    //
    // @since 0.1.0
    abstract consider(candidate: string): boolean;

    // Determine whether a fragment
    // of the given 'candidate' is
    // a plausible suggestion.
    // ---
    // The 'candidate' is split according
    // to the given 'delimiter'. If a
    // fragment passes the 'consider'
    // check, the suggestion is considered
    // plausible.
    //
    // @since 0.1.0
    abstract considerFragment(candidate: string, delimiter: RegExp): boolean;
}

export type Path = Segment[];

export type ReadPrefixedPath<Source extends string> =
    IsLiteral<Source> extends true
        ? TrimLeading<Source> extends `${"*"}${infer Tail}`
            ? TrimLeading<Tail> extends `${"/"}${infer Tail}`
                ? ReadPath<Tail, []>
                : None
            : ReadPath<Source, []>
        : Some<[]>;

export type CollectParameters<
    Path extends Segment[],
    Buffer = {},
> = Path extends [infer Head, ...infer Tail extends Segment[]]
    ? Head extends Parameter<infer Name extends string, infer Type>
        ? CollectParameters<Tail, Buffer & { [K in Name]: Type }>
        : CollectParameters<Tail, Buffer>
    : Buffer;

// Read a path.
// ---
// Attempt to read a series of
// slash-separated segments from
// the given 'Source'.
//
// @since 0.1.0
type ReadPath<Source extends string, Buffer extends Segment[]> =
    ReadSegment<Source> extends Some<
        [infer First extends Segment, infer Tail extends string]
    >
        ? TrimLeading<Tail> extends `${infer Head}${infer Tail}`
            ? Head extends "/"
                ? ReadPath<TrimLeading<Tail>, [...Buffer, First]>
                : None
            : Some<[...Buffer, First]>
        : None;

// Read a path segment.
// ---
// Attempt to read a single segment
// from the given 'Source'. If the
// segment represents a parameter,
// it is returned as such.
//
// @since 0.1.0
type ReadSegment<Source extends string> =
    ReadIdentifier<Source, Alnum> extends Some<
        [infer Name extends string, infer Tail extends string]
    >
        ? TrimLeading<Tail> extends `${":"}${infer Tail}`
            ? ReadParameter<TrimLeading<Tail>, Name>
            : Some<[Literal<Name>, TrimLeading<Tail>]>
        : None;

// Read a parameter segment.
// ---
// Attempt to read the annotated
// type and a potential suggester
// for a parameter segment under
// the given 'Name'
//
// @since 0.1.0
type ReadParameter<Source extends string, Name extends string> =
    ReadIdentifier<Source, Alnum> extends Some<
        [infer Type extends string, infer Tail extends string]
    >
        ? TrimLeading<Tail> extends `${"<"}${infer Tail}`
            ? ReadSuggester<TrimLeading<Tail>, ""> extends Some<
                  [infer _, infer Tail extends string]
              >
                ? TrimLeading<Tail> extends `${">"}${infer Tail}`
                    ? TrimLeading<Tail> extends `${"("}${infer Tail}`
                        ? ParseConstructor<
                              TrimLeading<Tail>,
                              Type
                          > extends Some<[infer T, infer Tail extends string]>
                            ? TrimLeading<Tail> extends `${")"}${infer Tail}`
                                ? Some<[Parameter<Name, T>, Tail]>
                                : None
                            : None
                        : None
                    : None
                : None
            : TrimLeading<Tail> extends `${"("}${infer Tail}`
              ? ParseConstructor<TrimLeading<Tail>, Type> extends Some<
                    [infer T, infer Tail extends string]
                >
                  ? TrimLeading<Tail> extends `${")"}${infer Tail}`
                      ? Some<[Parameter<Name, T>, Tail]>
                      : None
                  : None
              : None
        : None;

// Read a suggester clause.
// ---
// Attempt to read a suggester
// identifier surrounded by
// angle brackets.
//
// In order to reuse ParseIdentifier,
// the flow of this type is ever-so-
// slightly reversed. As a consequence,
// the angle brackets neither validated
// nor consumed by the type.
//
// @since 0.1.0
type ReadSuggester<
    Source extends string,
    Buffer extends string,
> = Source extends `${infer Head}${infer Tail}`
    ? Head extends `>`
        ? ParseIdentifier<TrimTrailing<Buffer>> extends Some<
              [infer Namespace extends string, infer Path extends string]
          >
            ? Some<[`${Namespace}:${Path}`, Source]>
            : None
        : ReadSuggester<Tail, `${Buffer}${Head}`>
    : None;

// Parse a parameter clause.
// ---
// Attempts to parse the arguments
// passed to a parameter constructor
// of the given 'Type'.
//
// The signature of the constructor
// depends on the type.
//
// @since 0.1.0
type ParseConstructor<
    Source extends string,
    Type extends string,
> = Type extends "number"
    ? Source extends `${")"}${string}`
        ? Some<[number, Source]>
        : Source extends `${".."}${infer Tail}`
          ? ReadFloat<TrimLeading<Tail>> extends Some<[infer _, infer Tail]>
              ? Some<[number, Tail]>
              : None
          : ReadFloat<Source> extends Some<
                  [infer _, infer Tail extends string]
              >
            ? TrimLeading<Tail> extends `${".."}${infer Tail}`
                ? TrimLeading<Tail> extends `${")"}${string}`
                    ? Some<[number, TrimLeading<Tail>]>
                    : ReadFloat<TrimLeading<Tail>> extends Some<
                            [infer _, infer Tail]
                        >
                      ? Some<[number, Tail]>
                      : None
                : None
            : None
    : Type extends "integer"
      ? Source extends `${")"}${string}`
          ? Some<[number, Source]>
          : Source extends `${".."}${infer Tail}`
            ? ReadInteger<TrimLeading<Tail>> extends Some<[infer _, infer Tail]>
                ? Some<[number, Tail]>
                : None
            : ReadInteger<Source> extends Some<
                    [infer _, infer Tail extends string]
                >
              ? TrimLeading<Tail> extends `${".."}${infer Tail}`
                  ? TrimLeading<Tail> extends `${")"}${string}`
                      ? Some<[number, TrimLeading<Tail>]>
                      : ReadInteger<TrimLeading<Tail>> extends Some<
                              [infer _, infer Tail]
                          >
                        ? Some<[number, Tail]>
                        : None
                  : None
              : None
      : Type extends "string"
        ? Source extends `${")"}${string}`
            ? Some<[string, Source]>
            : ReadIdentifier<Source, Alpha> extends Some<
                    ["word" | "greedy" | "quoted", infer Tail]
                >
              ? Some<[string, Tail]>
              : None
        : Type extends "boolean"
          ? Some<[boolean, Source]>
          : Type extends "position"
            ? Source extends `${")"}${string}`
                ? Some<[Vec3, Source]>
                : ReadIdentifier<Source, Alpha> extends Some<
                        ["aligned" | "freeform", infer Tail]
                    >
                  ? Some<[Vec3, Tail]>
                  : None
            : Type extends "identifier"
              ? Some<[Identifier, Source]>
              : Type extends "selector"
                ? Some<[Entity[], Source]>
                : Type extends "any"
                  ? Some<[any, Source]>
                  : None;

declare const Kind: unique symbol;
declare const Name: unique symbol;
declare const Type: unique symbol;

type Segment = {
    [Kind]: string;
    [Name]: string;
};

type Literal<Name extends string> = {
    [Kind]: "Literal";
    [Name]: Name;
};

type Parameter<Name extends string, T> = {
    [Kind]: "Parameter";
    [Name]: Name;
    [Type]: T;
};
