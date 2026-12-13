import { EventType, UnboundCallback } from "./disastrous/event_type";
import { ParseSelector, ValidateSelector } from "./disastrous/selector";
import { Property, Serializable } from "./serialization";
import { Identifier, ValidateIdentifier } from "./util/identifier";
import { AABB, Vec2, Vec3 } from "./math";
import { Some } from "./option";
import { Widen } from "./util";
import { IO } from "./io";
import {
    CollectParameters,
    Context,
    Path,
    ReadPrefixedPath,
    Source,
} from "./marshal/marshal";

export declare const fuse: Entrypoint;
export declare const io: IO;

// Constructor Functions
export declare const identifier: <T extends string>(
    identifier: ValidateIdentifier<T>,
) => Identifier;
export declare const vec2: (vector: [number, number] | Vec2) => Vec2;
export declare const vec3: (vector: [number, number, number] | Vec3) => Vec3;
export declare const aabb: (
    aabb: [[number, number, number] | Vec3, [number, number, number] | Vec3],
) => AABB;

/**
 * The script entrypoint.
 *
 * ---
 * A collection of functions to interact with the game from scripts.
 * An instance of the `Entrypoint` is always accessible as the `script` global.
 *
 * @since 0.1.0
 */
interface Entrypoint {
    /**
     * Register a disaster listener for the provided **selector**.
     *
     * ---
     * The specified callback will be called once a disaster that satisfies
     * the provided selector occurs. The signature of the callback depends
     * on the type of the disaster.
     *
     * ```ts
     * script.on("minecraft:interact/item[hand(main)]", (player, item) => {
     *     player.sendMessage("Hello, world!");
     *     return "pass";
     * })
     * ```
     *
     * @since 0.1.0
     */
    on<T extends string>(
        selector: ValidateSelector<T>,
        callback: ParseSelector<T> extends Some<infer Result>
            ? Result extends EventType<infer _, infer Callback>
                ? Callback
                : UnboundCallback
            : never,
    ): void;

    // Register a command on
    // the given path.
    // ---
    // @since 0.1.0
    command<T extends string>(
        path: ReadPrefixedPath<T> extends Some<infer _> ? T : never,
        command: (
            source: Source,
            args: ReadPrefixedPath<T> extends Some<infer P extends Path>
                ? CollectParameters<P>
                : unknown,
        ) => void,
    ): void;

    /**
     * Register a suggester for the specified `name`.
     *
     * ---
     * A **suggester** provides the completion options for a command parameter. The provided {@link Context} should be used to
     * filter out plausible suggestions based on the current input.
     *
     * Once registered, the suggester may be referenced by its name in a **parameter constructor** clause.
     *
     * ```ts
     * script.onSuggester("example:name", (_, ctx) => {
     *     return ["Marie", "Wanja"].filter(entry => ctx.matches(entry))
     * })
     *
     * script.onCommand("* /greet/name: string<example:name>()", ...)
     * ```
     *
     * @since `0.1.0`
     */
    suggest<T extends string>(
        name: ValidateIdentifier<T>,
        suggester: (src: Source, ctx: Context) => string[],
    ): void;

    property<T extends string, V extends Serializable>(
        property: ValidateIdentifier<T>,
        initial: V,
    ): Property<Widen<V>>;

    dispatch<T extends string>(
        event: ValidateIdentifier<T>,
        ...args: any
    ): any[];

    schedule(callback: () => void, delay: integer): void;

    // Return the current version
    // of the fuse runtime.
    // ---
    version(): string;
}

/**
 * Specifies an integer type.
 *
 * ---
 * Denotes that the number is expected to not have a fractional part.
 * Passing a floating-point number to a type annotated as `integer` may
 * and **will** lead to runtime errors.
 *
 * @since 0.1.0
 */
export type integer = number;

export type WithSuggestion<T extends string> = (string & {}) | T;
export type RGB = integer | [number, number, number];
export type ARGB = integer | [number | number, number, number];
