import { None, Some } from "./option";
import { ReadIdentifier, ReadInteger, TrimLeading } from "./source";

type ReadPath<Source extends string> =
    ReadIdentifier<TrimLeading<Source>> extends Some<[infer _, infer Tail extends string]>
        ? ReadSubscript<Tail> extends Some<infer Tail extends string>
            ? TrimLeading<Tail> extends `${infer Head}${infer Tail}`
                ? Head extends '/'
                    ? ReadPath<Tail>
                    : false
                : true
            : false
        : false

// Read a potential subscript
// operator from the given
// 'Source'.
// ---
// @since 0.1.0
type ReadSubscript<Source extends string>
    = TrimLeading<Source> extends `${'['}${infer Tail}`
        ? ReadInteger<TrimLeading<Tail>> extends Some<[infer _, infer Tail extends string]>
            ? TrimLeading<Tail> extends `${']'}${infer Tail extends string}`
                ? Some<Tail>
                : None
            : None
        : Some<Source>;
