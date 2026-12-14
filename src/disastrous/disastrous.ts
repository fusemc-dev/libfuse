import { Some, None } from "../option";
import { Server, World } from "../world/server";
import { NormalizeIdentifier, ReadParts } from "../util/identifier";
import { Entity, Player } from "../entity/entity";
import { Block } from "../block/block";
import { Vec3 } from "../math";
import { Hand, Item } from "../item/item";
import { TrimLeading } from "../source";

declare const Identifier: unique symbol;
declare const Signature: unique symbol;

type Dispatch = {
    [E in | Join | Load | Unload | InteractBlock
          | InteractEntity | InteractItem | TickServer
          | TickWorld | TickEntity | Break | Attack as E[typeof Identifier]]: E;
};

export type Selector<Source extends string>
    = TrimLeading<Source> extends `${'#'}${infer Tail}`
        ? ReadParts<TrimLeading<Tail>> extends Some<[infer _, infer _]>
            ? Source
            : never
        : ReadParts<TrimLeading<Source>> extends Some<[infer _, infer _]>
            ? Source
        : never

export type Select<Source extends string>
    = Selector<Source> extends Source
        ? Source extends `${'#'}${infer _}`
            ? Unbound
        : NormalizeIdentifier<Source> extends Some<infer Identifier extends string>
            ? Identifier extends keyof Dispatch
                ? Dispatch[Identifier][typeof Signature]
                : never
            : never
        : never

export type Join = {
    [Identifier]: "minecraft:join"
    [Signature]:  (self: Player) => void
};
export type Load = {
    [Identifier]: "minecraft:load"
    [Signature]:  (self: Server) => void
};
export type Unload = {
    [Identifier]: "minecraft:unload"
    [Signature]:  (self: Server) => void
};
export type TickServer = {
    [Identifier]: "minecraft:tick/server"
    [Signature]:  (self: Server) => void
};
export type TickWorld = {
    [Identifier]: "minecraft:tick/world"
    [Signature]:  (self: World) => void
};
export type TickEntity = {
    [Identifier]: "minecraft:tick/entity"
    [Signature]:  (self: Entity) => void
};
export type InteractItem = {
    [Identifier]: "minecraft:interact/item"
    [Signature]:  (player: Player,
                   item:   Item,
                   hand:   Hand) => "success" | "consume" | "pass" | "fail"
};
export type InteractBlock = {
    [Identifier]: "minecraft:interact/block"
    [Signature]:  (player:   Player,
                   block:    Block,
                   position: Vec3,
                   hand:     Hand) => "success" | "consume" | "pass" | "fail"
};
export type InteractEntity = {
    [Identifier]: "minecraft:interact/entity"
    [Signature]:  (player:   Player,
                   entity:   Entity,
                   position: Vec3,
                   hand:     Hand) => "success" | "consume" | "pass" | "fail"
};
export type Attack = {
    [Identifier]: "minecraft:attack"
    [Signature]:  (player: Player,
                   entity: Entity) => "cancel" | "pass"
};
export type Break = {
    [Identifier]: "minecraft:break"
    [Signature]:  (player:   Player,
                   block:    Block,
                   position: Vec3) => "cancel" | "pass"
};

export type Unbound = (...args: any) => any;
