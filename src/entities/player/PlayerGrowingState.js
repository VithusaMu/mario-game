import { bigSpriteConfig, loadPlayerSprites } from "../../../config/SpriteConfig.js";
import Animation from "../../../lib/Animation.js";
import ImageName from "../../enums/ImageName.js";
import PlayerStateName from "../../enums/PlayerStateName.js";
import SoundName from "../../enums/SoundName.js";
import { images, sounds } from "../../globals.js";
import Player from "./Player.js";
import PlayerState from "./PlayerState.js";


/**
 * Represents the growing state of the player.
 * @extends PlayerState
 */
export default class PlayerGrowingState extends PlayerState {
	/**
	 * Creates a new PlayerGrowingState instance.
	 * @param {Player} player - The player object.
	 */
	constructor(player) {
		super(player);
	}

	/**
	 * Called when entering the growing state.
	 */
	enter() {
        this.animationFinished = false;
        this.player.isBig = true;
        this.newHeight = 32;
		this.player.currentAnimation = this.player.animations.grow;
        // Reset the player's position by substracting 32 (height of big mario) by the player's height dimension
        this.player.position.y -= (this.newHeight - this.player.dimensions.y)
	}

	/**
	 * Updates the growing state.
	 * @param {number} dt - The time passed since the last update.
	 */
	update(dt) {
		super.update(dt);
        this.handleHorizontalMovement();
        if (this.player.currentAnimation.isDone()) {
            this.animationFinished = true;
            // from Player class, load player sprites with big sprite ver
            this.player.sprites = loadPlayerSprites(
                images.get(ImageName.Luigi),
                bigSpriteConfig
            )
            // Add new animations to go over old ones
            this.player.animations = {
                idle: new Animation(this.player.sprites.idle),
                walk: new Animation(this.player.sprites.walk, 0.07),
                jump: new Animation(this.player.sprites.jump),
                fall: new Animation(this.player.sprites.fall),
                skid: new Animation(this.player.sprites.skid),
                shrink: new Animation(this.player.sprites.shrink, 0.07, 1)
            };
            // Change the new height to 32
            this.player.dimensions.y = this.newHeight
        }
		this.checkTransitions();
	}

	/**
	 * Checks for state transitions.
	 */
	checkTransitions() {
		if (this.player.isOnGround && this.animationFinished) {
			if (Math.abs(this.player.velocity.x) < 0.1) {
				this.player.stateMachine.change(PlayerStateName.Idling);
			} else {
				this.player.stateMachine.change(PlayerStateName.Walking);
			}
		}
	}

    // Prevents the player from turning left or right
    handleHorizontalMovement() {
        if (!this.animationFinished) return;
        else super.handleHorizontalMovement();
    }

    // Doesn't apply gravity if the grow animation isn't done, which means that when the animation is done and he's jumping, it'll resume the jump instead of falling straight on the ground.
    applyGravity(dt) {
        if (!this.animationFinished) return;
        else super.applyGravity(dt);
    }

    // Prevent movement until the grow animation is done
    updatePosition(dt) {
        if (!this.animationFinished) return;
        else super.updatePosition(dt);
    }
}
