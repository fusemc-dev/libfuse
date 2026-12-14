import { fuse } from "./libfuse";

fuse.on("interact/item", (player, item, hand) => {
    const data = item.get("minecraft:custom_data");
    if (data["my_apple"] && hand.is("main")) {
        player.sendMessage("Hello, world!");
        return "success";
    }
    return "pass";
})
