declare const Kind: unique symbol;
declare const Message: unique symbol;
declare const Wrapped: unique symbol;

/**
 * An option type.
 *
 * ---
 *
 * Denotes a value of type `T` that may or may not be present. The `Option` type
 * is used throughout libfuse for various compile-time parsing routines.
 *
 * @since 0.1.0
 */
export type Option<T> = Some<T> | None;
export type Some<T> = { [Kind]: "Some"; [Wrapped]: T };
export type None = { [Kind]: "None" };

export type Unwrap<O> = UnwrapOr<O, never>;
export type UnwrapOr<O, D> = O extends Some<infer T> ? T : D;
