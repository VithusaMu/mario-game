import Entity from "./Entity.js";
import { objectSpriteConfig } from '../../config/SpriteConfig.js';
import Animation from '../../lib/Animation.js';
import Sprite from '../../lib/Sprite.js';
import Graphic from '../../lib/Graphic.js';
import Tile from '../services/Tile.js';
import { sounds, timer } from "../globals.js";
import SoundName from "../enums/SoundName.js";
import Easing from "../../lib/Easing.js";

/**
 * Represents a coin in the game.
 * @extends Entity
 */
export default class Coin extends Entity {
	/**
	 * Creates a new Coin instance.
	 * @param {number} x - The initial x-coordinate.
	 * @param {number} y - The initial y-coordinate.
	 * @param {Graphic} spriteSheet - The sprite sheet containing Coin graphics.
	 */
	constructor(x, y, spriteSheet) {
		super(x, y, Tile.SIZE, Tile.SIZE);

        this.isHit = false;

		// Create idle animation
		this.idleAnimation = new Animation(
			objectSpriteConfig.coin.map(
				(frame) =>
					new Sprite(
						spriteSheet,
						frame.x,
						frame.y,
						frame.width,
						frame.height
					)
			),
			0.1 // Animation interval
		);

	}

    /**
	 * Updates the Coin's state.
	 * @param {number} dt - The time passed since the last update.
	 */
	update(dt) {
		this.idleAnimation.update(dt);
	}

    /**
	 * Renders the Coin.
	 * @param {CanvasRenderingContext2D} context - The rendering context.
	 */
    render(context) {
		context.save();

        context.translate(
            Math.floor(this.position.x),
            Math.floor(this.position.y)
        );
		this.idleAnimation.getCurrentFrame().render(0, 0);

		context.restore();
    }

	/**
	 * Marks the coin as hit.
	 */
	hit() {
        this.isHit = true;
        sounds.play(SoundName.Coin)
	}

    /**
     * Tweens the coin to rise up and down before disappearing.
     */
    async popOut() {
        await timer.tweenAsync(
            this.position,
            { y: this.position.y - Tile.SIZE * 3 },
            0.3,
            Easing.easeOutQuad
        );

        await timer.tweenAsync(
            this.position,
            { y: this.position.y + 10 },
            0.2,
            Easing.easeInQuad
        );

        this.isHit = true;
    }
}