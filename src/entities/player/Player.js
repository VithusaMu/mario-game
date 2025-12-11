import { images, sounds, timer } from '../../globals.js';
import {
	loadPlayerSprites,
	smallSpriteConfig,
} from '../../../config/SpriteConfig.js';
import Vector from '../../../lib/Vector.js';
import ImageName from '../../enums/ImageName.js';
import Animation from '../../../lib/Animation.js';
import Map from '../../services/Map.js';
import Entity from '../Entity.js';
import StateMachine from '../../../lib/StateMachine.js';
import PlayerStateName from '../../enums/PlayerStateName.js';
import PlayerWalkingState from './PlayerWalkingState.js';
import PlayerJumpingState from './PlayerJumpingState.js';
import PlayerSkiddingState from './PlayerSkiddingState.js';
import PlayerFallingState from './PlayerFallingState.js';
import PlayerIdlingState from './PlayerIdlingState.js';
import PlayerGrowingState from './PlayerGrowingState.js';
import PlayerShrinkingState from './PlayerShrinkingState.js';
import SoundName from '../../enums/SoundName.js';

/**
 * Represents the player character in the game.
 * @extends Entity
 */
export default class Player extends Entity {
	/**
	 * Creates a new Player instance.
	 * @param {number} x - The initial x-coordinate.
	 * @param {number} y - The initial y-coordinate.
	 * @param {number} width - The width of the player.
	 * @param {number} height - The height of the player.
	 * @param {Map} map - The game map instance.
	 */
	constructor(x, y, width, height, map) {
		super(x, y, width, height);

		this.initialPosition = new Vector(x, y);
		this.position = new Vector(x, y);
		this.dimensions = new Vector(width, height);
		this.velocity = new Vector(0, 0);
		this.map = map;
		this.facingRight = true;
		this.isBig = false;
		this.isInvincible = false; // invincibility frames
		this.invincibilityDuration = 2;
		this.flickerInterval = 0.2

		// Load player sprites
		this.sprites = loadPlayerSprites(
			images.get(ImageName.Luigi),
			smallSpriteConfig
		);

		// Create animations for different player states
		this.animations = {
			idle: new Animation(this.sprites.idle),
			walk: new Animation(this.sprites.walk, 0.07),
			jump: new Animation(this.sprites.jump),
			fall: new Animation(this.sprites.fall),
			skid: new Animation(this.sprites.skid),
			grow: new Animation(this.sprites.grow, 0.07, 1),
			shrink: new Animation(this.sprites.shrink, 0.07, 1)
		};

		this.currentAnimation = this.animations.idle;

		// Initialize state machine for player behavior
		this.stateMachine = new StateMachine();

		// Add states to the state machine
		this.stateMachine.add(
			PlayerStateName.Walking,
			new PlayerWalkingState(this)
		);
		this.stateMachine.add(
			PlayerStateName.Jumping,
			new PlayerJumpingState(this)
		);
		this.stateMachine.add(
			PlayerStateName.Skidding,
			new PlayerSkiddingState(this)
		);
		this.stateMachine.add(
			PlayerStateName.Falling,
			new PlayerFallingState(this)
		);
		this.stateMachine.add(
			PlayerStateName.Growing,
			new PlayerGrowingState(this)
		),
		this.stateMachine.add(
			PlayerStateName.Shrinking,
			new PlayerShrinkingState(this)
		)
		this.stateMachine.add(
			PlayerStateName.Idling,
			new PlayerIdlingState(this)
		);
	}

	/**
	 * Updates the player's state.
	 * @param {number} dt - The time passed since the last update.
	 */
	update(dt) {
		this.stateMachine.update(dt);
		this.checkGoombaCollision();
		this.checkCoinCollision();
		this.checkMushroomCollision();
	}

	/**
	 * Renders the player.
	 * @param {CanvasRenderingContext2D} context - The rendering context.
	 */
	render(context) {
		context.save();
		context.globalAlpha = this.isInvincible ? this.flicker : 1;
		this.stateMachine.render(context);
		context.restore();
	}

	/**
	 * Checks for collisions with Goombas.
	 */
	checkGoombaCollision = () => {
		this.map.goombas.forEach((goomba) => {
			if (this.collidesWith(goomba) && !goomba.isDead) {
				goomba.onCollideWithPlayer(this);
			}
		});
	};

	/**
	 * Checks for collisions with Coins.
	 */
	checkCoinCollision = () => {
		this.map.coins.forEach((coin) => {
			if (this.collidesWith(coin) && !coin.isHit) {
				coin.hit();
			}
		});
	}

	/**
	 * Checks for collisions with Mushrooms.
	 */
	checkMushroomCollision = () => {
		this.map.mushrooms.forEach((mushroom) => {
			if (this.collidesWith(mushroom) && !mushroom.isTriggered) {
				mushroom.hit();
				// makes same noise when collecting a second mushroom in Super Mario World
				sounds.play(SoundName.Powerup)
				if (!this.isBig) {
					this.stateMachine.change(PlayerStateName.Growing)
				}
			}
		});
	}

	/**
	 * Handles player death by resetting position.
	 */
	die() {
		this.position.set(this.initialPosition.x, this.initialPosition.y);
	}

	/**
	 * Handles player cooldown
	 */
	startInvincibility() {
		this.isInvincible = true;
		this.flicker = 1;

		timer.addTask(
			() => {
				this.flicker = this.flicker === 1 ? 0.5 : 1;
			},
			this.flickerInterval,
			this.invincibilityDuration,
			() => {
				// Stop invincibility and reset the flicker to normal
				this.isInvincible = false;
				this.flicker = 1;
			}
    	);
	}
}
