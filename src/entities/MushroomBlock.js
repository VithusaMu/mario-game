import Easing from "../../lib/Easing.js";
import SoundName from "../enums/SoundName.js";
import { sounds, timer } from "../globals.js";
import Tile from "../services/Tile.js";
import Block from "./Block.js";
import Mushroom from "./Mushroom.js";

/**
 * Represents a mushroom in a block. Inherited from Block.
 */
export default class MushroomBlock extends Block {
    constructor(x, y, spriteSheet, map) {
        super(x, y, spriteSheet);
        this.containsMushroom = true;
        this.map = map
    }

    /**
	 * Handles the block being hit.
	 * @param {Map} map - The game map containing collision information.
	 * @returns {Promise<boolean>} A promise that resolves to true if the block was hit, false otherwise.
	 */
	async hit(map) {
		if (!this.isHit) {
			this.isHit = true;
			sounds.play(SoundName.Bump);

			await timer.tweenAsync(
				this.position,
				{ y: this.position.y - 5 },
				0.1,
				Easing.easeInOutQuad
			);
			await timer.tweenAsync(
				this.position,
				{ y: this.position.y + 5 },
				0.1,
				Easing.easeInOutQuad
			);

			this.currentSprite = this.sprites[1];
			
			// If the block contains a mushroom, initialize a new mushroom and push it to the map.
			if (this.containsMushroom) {
                sounds.play(SoundName.SproutItem)
				const mushroom = new Mushroom(
					this.position.x,
					this.position.y - Tile.SIZE,
                    Tile.SIZE,
                    Tile.SIZE,
					this.spriteSheet,
                    this.map
				)
				map.mushrooms.push(mushroom)
				this.containsMushroom = false;
			}

			return true;
		}

		return false;
	}
    
}