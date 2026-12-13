import { Registered } from "../registered";
import { Identifier, ValidateIdentifier } from "../util/identifier";

export abstract class Attribute implements Registered {
    declare readonly type: Identifier;

    private constructor() {}

    /**
     * Compute the value of the attribute.
     *
     * ---
     *
     * @since 0.1.0
     */
    abstract compute(): number;

    /**
     * Retrieve the base value of the attribute.
     *
     * ---
     *
     * The _base value_ of an attribute doesn't necessarily correspond to its default value, and **may
     * be modified** through an appropriate overload.
     *
     * @since 0.1.0
     */
    abstract base(): number;

    /**
     * Set the base value of the attribute to the specified `amount`.
     *
     * ---
     *
     * @since 0.1.0
     */
    abstract base(amount: number): void;

    // Reset the base value of
    // the attribute.
    // ---
    abstract reset(): void;

    /**
     * Apply a modifier to the attribute.
     *
     * ---
     *
     * A modifier may be marked as `transient`, in which case it is not persisted when the entity is saved.
     *
     * @since 0.1.0
     */
    abstract modify<T extends string>(modifier: {
        name: ValidateIdentifier<T>;
        transient?: boolean;
        operation: {
            type: "constant" | "multiplied_base" | "multiplied_total";
            amount: number;
        };
    }): void;

    // Determine whether the given
    // 'modifier' exists on the
    // attribute.
    // ---
    abstract has<T extends string>(modifier: ValidateIdentifier<T>): void;
    abstract remove<T extends string>(modifier: ValidateIdentifier<T>): void;

    abstract modifiers(): Identifier[];

    abstract isOf<T extends string>(type: ValidateIdentifier<T>): boolean;
    abstract isIn<T extends string>(type: ValidateIdentifier<T>): boolean;
}
