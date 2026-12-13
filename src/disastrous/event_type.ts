import { Some, None } from "../option";
import { Player } from "../entity/living/player";
import { Server } from "../world/server";
import { NormalizeIdentifier } from "../util/identifier";
import { Nominal } from "../util";
import { Entity } from "../entity/entity";
import { World } from "../world/world";
import { Block } from "../block/block";
import { Vec3 } from "../math";

export type Dispatch = {
    [E in
        | Join
        | Load
        | TickServer
        | TickWorld
        | TickEntity
        | Break as E["identifier"]]: E;
};

export type Lookup<Identifier extends string> =
    NormalizeIdentifier<Identifier> extends Some<
        infer Normalized extends string
    >
        ? Normalized extends keyof Dispatch
            ? Some<Dispatch[Normalized]>
            : None
        : None;

export type Join = NormalizedEventType<"join", (player: Player) => void>;
export type Load = NormalizedEventType<"load", (server: Server) => void>;
export type TickServer = NormalizedEventType<
    "tick/server",
    (server: Server) => void
>;
export type TickWorld = NormalizedEventType<
    "tick/world",
    (world: World) => void
>;
export type TickEntity = NormalizedEventType<
    "tick/entity",
    (entity: Entity) => void
>;
export type Break = NormalizedEventType<
    "break",
    (plyer: Player, block: Block, position: Vec3) => "cancel" | "pass"
>;

export type UnboundCallback = (...args: any) => any;

type NormalizedEventType<
    Identifier extends string,
    Callback extends UnboundCallback,
> =
    NormalizeIdentifier<Identifier> extends Some<
        infer Normalized extends string
    >
        ? EventType<Normalized, Callback>
        : never;

export type EventType<
    Identifier extends string,
    Callback extends UnboundCallback,
> = Nominal<
    "EventType",
    {
        identifier: Identifier;
        callback: Callback;
    }
>;
