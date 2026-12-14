import { Block, BlockDefinition } from "../block/block";
import { Entity, EntityDefinition, Player } from "../entity/entity";
import { integer } from "../libfuse";
import { Vec3 } from "../math";
import { Registered } from "../registered";
import { Sound } from "../sound";
import { Identifier, ValidateIdentifier } from "../util/identifier";
import { Particle } from "../util/particle";
import { Text } from "../util/typography";

export abstract class Server {
    private constructor() {}

    // Return the world by
    // the given 'identifier'.
    // ---
    // If no world is registered
    // under the givne identifier,
    // 'undefined' is returned instead.
    //
    // @since 0.1.0
    abstract world<T extends string>(identifier: ValidateIdentifier<T>): World | undefined;
    // Return the list of all
    // registered worlds.
    // ---
    // @since 0.1.0
    abstract worlds(): World[];
    // Return the player by
    // the given 'name'
    // ---
    // If no player with the given
    // name is online, 'undefined'
    // is returned instead.
    //
    // @since 0.1.0
    abstract player(name: string): Player | undefined;
    // Return the list of all
    // online players.
    // ---
    // @since 0.1.0
    abstract players(): Player[];
    // Broadcast the given 'callback'
    // to all online players.
    // ---
    // @since 0.1.0
    abstract broadcast(callback: (player: Player) => void): void;

    // Return the bossbar under
    // the given 'identifier'.
    // ---
    // If 'action' is set to 'create',
    // the bossbar with the given name
    // is created unless it already
    // exists.
    //
    // If 'action' is set to 'remove',
    // the bossbar is removed instead.
    //
    // @since 0.1.0
    abstract bossbar<T extends string>(identifier: ValidateIdentifier<T>,
                                       options?:   | { action: "create", name: Text }
                                                   | { action: "remove" }
                                                   | { action: "return" }): Bossbar;
    // Return the list of all
    // registered bossbars.
    // ---
    // @since 0.1.0
    abstract bossbars(): Bossbar[];

    // Return the current value
    // of the given gamerule.
    // ---
    // @since 0.1.0
    abstract gamerule<T extends string>(type: ValidateIdentifier<T>): number | boolean;
    // Set the given gamerule
    // to the given 'value'.
    // ---
    // @since 0.1.0
    abstract gamerule<T extends string>(type:  ValidateIdentifier<T>,
                                        value: number | boolean): void;
    // Return the current
    // difficulty.
    // ---
    // @since 0.1.0
    abstract difficulty(): 'peaceful' | 'easy' | 'normal' | 'hard' | 'hardcore';
    // Set the difficulty to
    // the given one.
    // ---
    // @since 0.1.0
    abstract difficulty(difficulty: 'peaceful' | 'easy' | 'normal' | 'hard' | 'hardcore',
                        options?:   { force?: boolean }): boolean;
    // Return the objective
    // under the given 'name'.
    // ---
    // If 'action' is set to 'create',
    // the objective of the given type
    // is created unless it already
    // exists.
    //
    // If 'action' is set to 'remove',
    // the objective is removed instead.
    //
    // @since 0.1.0
    abstract objective(name:     string,
                       options?: | { action: "create", type: string }
                                 | { action: "remove" }
                                 | { action: "return" }): Objective;
    // Return the list of all
    // registered objectives.
    // ---
    // @since 0.1.0
    abstract objectives(): Objective[];
    // Return the clock registered
    // under the given 'type'.
    // ---
    // @since 0.1.0
    abstract clock<T extends string>(type: ValidateIdentifier<T>): Clock;
    // Return the registry under
    // the given 'identifier'.
    // ---
    // @since 0.1.0
    abstract registry<T extends string>(type: ValidateIdentifier<T>): Registry;
    // Initiate the shutdown
    // sequence of the server.
    // ---
    // @since 0.1.0
    abstract stop(): void;
}

export abstract class World implements Registered {
    // The registered type of the
    // dimension represented by
    // the world.
    // ---
    // @since 0.1.0
    declare readonly type: Identifier;
    // The associated server
    // instance.
    // ---
    // @since 0.1.0
    declare readonly server: Server;

    private constructor() {}

    abstract isOf<S extends string>(identifier: ValidateIdentifier<S> | Identifier): boolean;
    abstract isIn<S extends string>(identifier: ValidateIdentifier<S> | Identifier): boolean;

    // Return the block at the
    // given position.
    // ---
    // @since 0.1.0
    abstract block(position: Vec3 | [number, number, number]): Block;
    // Set the block at the
    // given position to the
    // specified 'block'
    // ---
    // @since 0.1.0
    abstract block(position: Vec3 | [number, number, number],
                   block:    Block | BlockDefinition): void;
    // Break the block at the
    // given position.
    // ---
    // Spawns the appropriate particle,
    // plays the appropritate sound,
    // and sets the block at the given
    // position to 'minecraft:air'.
    //
    // If 'drop' is set to 'true',
    // the appropriate loot table
    // is dropped too.
    //
    // @since 0.1.0
    abstract break(position: Vec3 | [number, number, number],
                   options?: { drop?: boolean }): void;
    // Spawn the entity defined by
    // the given definition at the
    // specified position.
    // ---
    // @since 0.1.0
    abstract spawn(definition: EntityDefinition,
                   position:   Vec3 | [number, number, number]): Entity;
    // Drop the given loot table
    // as a series of items at
    // the specified position.
    // ---
    // @since 0.1.0
    abstract drop<T extends string>(table:    ValidateIdentifier<T> | Identifier,
                                    position: Vec3 | [number, number, number]): void;
    // Return the default clock
    // of the dimension represented
    // by the world.
    // ---
    // If no default clock is defined
    // for the dimension, 'undefined'
    // is returned instead.
    //
    // Among the standard dimensions,
    // only 'minecraft:overworld' and
    // 'minecraft:the_end' have a
    // default clock defined.
    //
    // @since 0.1.0
    abstract clock(): Clock | undefined;
    // Select all entities that
    // satisfy the given 'predicate'
    // from the world.
    // ---
    // @since 0.1.0
    abstract select(predicate: (entity: Entity) => boolean): Entity[];
    // Spawn the given particle
    // at the specified position.
    // ---
    // @since 0.1.0
    abstract particle(particle: Particle,
                      position: Vec3 | [number, number, number]): void;
    // Play the given sound at
    // the specified position.
    // ---
    // @since 0.1.0
    abstract playSound(sound:    Sound,
                       position: Vec3 | [number, number, number]): void;
    // Parse and run the given
    // command in the default
    // context.
    // ---
    // @since 0.1.0
    abstract execute(command: string): void;
    // Run the given function
    // in the default context.
    // ---
    // @since 0.1.0
    abstract function<T extends string>(identifier: ValidateIdentifier<T>): void;
}

export abstract class Bossbar {

    private constructor() {}

    abstract name(): Text;
    abstract name(name: Text): void;
    abstract visible(): boolean;
    abstract visible(visible: boolean): void;;
}

export abstract class Clock {

    private constructor() {}

    abstract query<T extends string>(timeline: ValidateIdentifier<T>): void;
    abstract set(time: number): void;
    abstract set<T extends string>(marker: ValidateIdentifier<T>): void;
    
    abstract rate(): number;
    abstract rate(rate: number): void;
    abstract pause(): boolean;
    abstract resume(): boolean;
}

export abstract class Objective {

    declare readonly name: string;
    declare readonly type: string;

    private constructor() {}

    abstract get(name: string): integer;
    abstract set(name: string, value: integer): integer;
    abstract increment(name: string): integer;
    abstract decrement(name: string): integer;
    abstract reset(name: string): integer;
}

export abstract class Registry implements Registered, Iterable<string> {
    declare readonly type: Identifier;

    private constructor() {}

    abstract contains<S extends string>(key: ValidateIdentifier<S>): boolean;
    abstract entries(): Identifier[];

    abstract isOf<T extends string>(type: ValidateIdentifier<T>): boolean;
    abstract isIn<T extends string>(type: ValidateIdentifier<T>): boolean;

    abstract [Symbol.iterator](): Iterator<string>;
}
