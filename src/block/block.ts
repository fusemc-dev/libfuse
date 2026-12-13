import { Item, ItemDefinition } from "../item/item";
import { Registered } from "../registered";
import { Identifier, ValidateIdentifier } from "../util/identifier";

export abstract class Block implements Registered {
    declare readonly type: Identifier;

    private constructor() {}

    abstract isOf<S extends string>(type: ValidateIdentifier<S>): boolean;
    abstract isIn<S extends string>(type: ValidateIdentifier<S>): boolean;

    // Compute a block with the
    // given 'property' set to
    // the given 'value'.
    // ---
    // @since 0.1.0
    abstract with(property: string, value: any): Block;
    abstract get(property: string): Block;
}

export abstract class Tile implements Registered {
    declare readonly type: Identifier;

    private constructor() {}

    abstract content(slot: string): Item;
    abstract insert(slot: string, candidate: Item | ItemDefinition): boolean;
    abstract drop<T extends string>(table: ValidateIdentifier<T>): number;

    abstract get(path: string): string;
    abstract set(path: string, value: any): boolean;

    abstract isIn<T extends string>(type: ValidateIdentifier<T>): boolean;
    abstract isOf<T extends string>(type: ValidateIdentifier<T>): boolean;
}

export type BlockDefinition =
    | {
          type: string;
          properties?: Record<string, any>;
      }
    | Block;
