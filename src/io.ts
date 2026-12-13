export abstract class IO {
    private constructor() {}

    /**
     * Outputs the specified message to the console.
     *
     * ---
     *
     * The message is annotated as having come from the script's resource location:
     *
     * @since 0.1.0
     */
    abstract log(message: string): void;

    /**
     * Outputs the provided `datum` to the console.
     *
     * ---
     *
     * The datum is inspected dynamically, producing a debug representation of its state.
     *
     * ```
     * (example:script) [ "bar", true ]
     * ```
     *
     * @since 0.1.0
     */
    abstract log(datum: any): void;

    abstract warn(message: string): void;

    /**
     * Outputs the provided `datum` to the console at the `warn` level.
     *
     * ---
     *
     * The datum is inspected dynamically, producing a debug representation of its state.
     *
     * ```
     * (example:script) [ "bar", true ]
     * ```
     *
     * @since 0.1.0
     */
    abstract warn(datum: any): void;

    abstract error(message: string): void;
    /**
     * Outputs the provided `datum` to the console at the `error` level.
     *
     * ---
     *
     * The datum is inspected dynamically, producing a debug representation of its state.
     *
     * ```
     * (example:script) [ "bar", true ]
     * ```
     *
     * @since 0.1.0
     */
    abstract error(datum: any): void;

    abstract read(path: string): byte[];
    abstract readString(path: string): string;
    abstract write(path: string, buffer: byte[]): boolean;
    abstract writeString(path: string, content: string): boolean;
    abstract append(path: string, buffer: byte[]): boolean;
    abstract appendString(path: string, content: string): boolean;

    abstract ls(path: string): string[];
    abstract rm(path: string): boolean;
    abstract mkdir(path: string): boolean;
}

// Denotes an unsigned byte.
// ---
export type byte = ConstructByte<[]>;

type ConstructByte<Buffer extends number[]> = Buffer["length"] extends 256
    ? Buffer[number]
    : ConstructByte<[...Buffer, Buffer["length"]]>;
