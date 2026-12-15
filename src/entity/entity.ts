import { Item, ItemDefinition } from "../item/item";
import { integer, WithSuggestion } from "../libfuse";
import { Vec2, Vec3 } from "../math";
import { Registered } from "../registered";
import { Sound } from "../sound";
import { Identifier, Lenient, ValidateIdentifier } from "../util/identifier";
import { Text } from "../util/typography";
import { World } from "../world/server";
import { Attribute } from "./attribute";

export abstract class Entity implements Registered {
    declare readonly type: Identifier;

    protected constructor() {}

    abstract isOf(type: Lenient<"minecraft:player">): this is Player;
    abstract isOf<T extends string>(type: ValidateIdentifier<T>): boolean;
    abstract isIn<T extends string>(type: ValidateIdentifier<T>): boolean;

    abstract get(path: string): any;
    abstract set(path: string, value: any): boolean;

    abstract content(slot: string): Item;
    abstract insert(slot: string, candidate: Item | ItemDefinition): void;

    abstract tag(tag: string, options?: { action: "append" }
                                      | { action: "remove" }
                                      | { action: "return" }): boolean;
    
    abstract matches<T extends string>(predicate: ValidateIdentifier<T>,): boolean;
    abstract damage<T extends string>(type: ValidateIdentifier<T>, amount: number,): boolean;
    abstract execute(command: string): void;
    abstract function<T extends string>(identifier: ValidateIdentifier<T>): void;
    abstract swing(): void;
    abstract remove(): void;
    abstract kill(): void;

    abstract teleport<T extends string>(world:    World | ValidateIdentifier<T>,
                                        position: Vec3 | [number, number, number],
                                        rotation: Vec2 | [number, number]): boolean;

    abstract sneaking(): boolean;
    abstract position(): Vec3;
    abstract world(): World;
}

export abstract class Living extends Entity {
    protected constructor() {
        super();
    }

    abstract effect<T extends string>(type: ValidateIdentifier<T>, options?: { action: "grant", duration: number, amplifier: number }
                                                                           | { action: "clear" }
                                                                           | { action: "return" }): { duration: number, amplifier: number };
    abstract attribute<T extends string>(type: ValidateIdentifier<T>): Attribute;
}

export abstract class Player extends Living {
    private constructor() {
        super();
    }

    abstract title(title: Text): void;
    abstract subtitle(subtitle: Text): void;
    abstract actionbar(actionbar: Text): void;

    abstract advancement<T extends string>(type: ValidateIdentifier<T>, options?: { action: "grant", criterion?: string }
                                                                               |  { action: "revoke", criterion?: string }
                                                                               |  { action: "return", criterion?: string }): boolean;

    abstract sendMessage(message: Text): void;
    abstract playSound(sound: Sound): void;

    abstract offer(candidate: Item | ItemDefinition): boolean;
    abstract drop<T extends string>(table: ValidateIdentifier<T>): integer;
}

export type EntityDefinition =
    | {
          type: WithSuggestion<"minecraft:">;
          payload?: {
              [_: string]: any;
          };
      }
    | WithSuggestion<"minecraft:">;
