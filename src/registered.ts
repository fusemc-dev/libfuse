import { Identifier, ValidateIdentifier } from "./util/identifier";

export interface Registered {
    readonly type: Identifier;

    isOf<T extends string>(type: ValidateIdentifier<T>): boolean;
    isIn<T extends string>(type: ValidateIdentifier<T>): boolean;
}
