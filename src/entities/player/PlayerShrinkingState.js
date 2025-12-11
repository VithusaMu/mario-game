import { loadPlayerSprites, smallSpriteConfig } from "../../../config/SpriteConfig.js";
import Animation from "../../../lib/Animation.js";
import ImageName from "../../enums/ImageName.js";
import PlayerStateName from "../../enums/PlayerStateName.js";
import SoundName from "../../enums/SoundName.js";
import { images, sounds } from "../../globals.js";
import Player from "./Player.js";
import PlayerState from "./PlayerState.js";


/**
 * Represents the shrinking state of the player.
 * @extends PlayerState
 */
export default class PlayerShrinkingState extends PlayerState {
	/**
	 * Creates a new PlayerShrinkingState instance.
	 * @param {Player} player - The player object.
	 */
	constructor(player) {
		super(player);
	}

	/**
	 * Called when entering the shrinking state.
	 */
	enter() {
        this.animationFinished = false;
        this.player.isBig = false;
        this.newHeight = 24;
		this.player.currentAnimation = this.player.animations.shrink;
        sounds.play(SoundName.Pipe)
	}

	/**
	 * Updates the shrinking state.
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
                smallSpriteConfig
            )
            // Add new animations to go over old ones
            this.player.animations = {
                idle: new Animation(this.player.sprites.idle),
                walk: new Animation(this.player.sprites.walk, 0.07),
                jump: new Animation(this.player.sprites.jump),
                fall: new Animation(this.player.sprites.fall),
                skid: new Animation(this.player.sprites.skid),
                grow: new Animation(this.player.sprites.grow, 0.07, 1),
            };
            // Reset the player's position by subtracting the player's height dimension by 24 (height of small mario)
            this.player.position.y += (this.player.dimensions.y - this.newHeight) 
            this.player.dimensions.y = this.newHeight;
        }
		this.checkTransitions();
        this.player.startInvincibility()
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

    // Doesn't apply gravity if the shrink animation isn't done, which means that when the animation is done and he's jumping, it'll resume the jump instead of falling straight on the ground.
    applyGravity(dt) {
        if (!this.animationFinished) return;
        else super.applyGravity(dt);
    }

    // Prevent movement until the shrink animation is done
    updatePosition(dt) {
        if (!this.animationFinished) return;
        else super.updatePosition(dt);
    }

    render(context) {
        context.save();
        context.globalAlpha = this.animationFinished ? 1 : 0.5;

        super.render(context);

        context.restore();
    }
}