import { Block, BlockDefinition } from "../block/block";
import { Bossbar } from "../bossbar";
import { Entity, EntityDefinition, Player } from "../entity/entity";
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

    // -- all of the bossbar methods are debatable --
    abstract createBossbar<T extends string>(identifier: ValidateIdentifier<T>,
                                             name:       Text): Bossbar;
    abstract removeBossbar<T extends string>(identifier: ValidateIdentifier<T>): boolean;
    abstract bossbars<T extends string>(identifier: ValidateIdentifier<T>): Bossbar[];
    abstract bossbar<T extends string>(identifier: ValidateIdentifier<T>,): Bossbar;
    // -- all of the bossbar methods are debatable --

    // Return the current value
    // of the given gamerule.
    // ---
    // @since 0.1.0
    abstract gamerule<T extends string>(type: ValidateIdentifier<T>): number | boolean;
    // Set the given gamerule
    // to the given 'value'.
    // ---
    // @since 0.1.0
    abstract gamerule<T extends string>(type: ValidateIdentifier<T>,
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
    // Return the registry under
    // the given 'identifier'.
    // ---
    // @since 0.1.0
    abstract registry<S extends string>(type: ValidateIdentifier<S>): Registry;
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
    abstract break(position: Vec3 | [number, number, number], options?: { drop?: boolean }): void;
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

export abstract class Registry implements Registered, Iterable<string> {
    declare readonly type: Identifier;

    private constructor() {}

    abstract contains<S extends string>(key: ValidateIdentifier<S>): boolean;
    abstract entries(): Identifier[];

    abstract isOf<T extends string>(type: ValidateIdentifier<T>): boolean;
    abstract isIn<T extends string>(type: ValidateIdentifier<T>): boolean;

    abstract [Symbol.iterator](): Iterator<string>;
}
