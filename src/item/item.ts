import { integer, WithSuggestion } from "../libfuse";
import { Registered } from "../registered";
import { Identifier, ValidateIdentifier } from "../util/identifier";

// A reference to an item in an
// inventory, typically referred
// to as an 'item stack'.
// ---
// @since 0.1.0
export abstract class Item implements Registered {
    // The registered type
    // of the item.
    // ---
    // @since 0.1.0
    declare readonly type: Identifier;
    // The reactive count of the item.
    // ---
    // Despite being annotated as
    // 'readonly', the 'count' property
    // correctly represents the count of
    // the item at any given moment.
    //
    // @since 0.1.0
    declare readonly count: number;

    private constructor() {}

    // Decrement the count of
    // the item stack.
    // ---
    // @since 0.1.0
    abstract decrement(): this;
    // Increment the count of
    // the item stack.
    // ---
    // @since 0.1.0
    abstract increment(): this;
    // Determine whether the
    // the item stack is empty.
    // ---
    // @since 0.1.0
    abstract isEmpty(): boolean;
    // Compute the value of the
    // given 'component' on the
    // item stack.
    // ---
    // @since 0.1.0
    abstract get<T extends string>(component: ValidateIdentifier<T>): any;
    // Set the given 'component'
    // on the item stack to the
    // given 'value'.
    // ---
    // @since 0.1.0
    abstract set<T extends string>(component: ValidateIdentifier<T>,
                                   value:     any): void;
    // Determine whether the item
    // is of the given 'type'.
    // ---
    // @since 0.1.0
    abstract isOf<T extends string>(type: ValidateIdentifier<T> | Identifier): boolean;
    // Determine whether the item
    // is in the given 'tag'.
    // ---
    // @since 0.1.0
    abstract isIn<T extends string>(tag: ValidateIdentifier<T> | Identifier): boolean;

    // abstract matches(other: Item): boolean;
    // abstract isCompatible(other: Item): boolean;

    abstract toString(): string;
}

export abstract class Hand {

    private constructor() {};

    abstract is(hand: Hand | "main" | "off"): boolean;
}

export type ItemDefinition = {
    type: WithSuggestion<"minecraft:">;
    count: integer;
    components?: {};
};
