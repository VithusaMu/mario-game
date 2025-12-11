import { objectSpriteConfig } from "../../config/SpriteConfig.js";
import Easing from "../../lib/Easing.js";
import Graphic from "../../lib/Graphic.js";
import Sprite from "../../lib/Sprite.js";
import { timer } from "../globals.js";
import Map from "../services/Map.js";
import Tile from "../services/Tile.js";
import Entity from "./Entity.js";


/**
 * Represents a Mushroom powerup in the game.
 * @extends Entity
 */
export default class Mushroom extends Entity {
    /**
     * Creates a new Mushroom instance.
     * @param {number} x - The initial x-coordinate.
     * @param {number} y - The initial y-coordinate.
     * @param {number} width - The width of the Mushroom.
     * @param {number} height - The height of the Mushroom.
     * @param {Graphic} spriteSheet - The sprite sheet containing Mushroom graphics.
     * @param {Map} map - The game map instance.
     */
    constructor(x, y, width, height, spriteSheet, map) {
        super(x, y, width, height);
        this.map = map;
        this.speed = 50; // Pixels per second
        this.direction = 1; // 1 for right, -1 for left
        this.gravity = 800;
        this.verticalSpeed = 0;
        this.isTriggered = false;
        this.duration = 10;

        this.flicker = 1;
        this.flickerInterval = 0.15;

        // Create sprite
        const frame = objectSpriteConfig.mushroom[0];
        this.sprite = new Sprite(
            spriteSheet,
            frame.x,
            frame.y,
            frame.width,
            frame.height
        )

        this.startFlicker()
    }

    async startFlicker() {
        await timer.wait(this.duration / 2)
        
        timer.addTask(
            () => {
                // Flickers between solid and semi transparent
                this.flicker = this.flicker === 1 ? 0.5 : 1;
            },
            this.flickerInterval,       
            this.duration / 2,              
            () => {                     
                // callback, triggers to true and removes mushroom.
                this.isTriggered = true;
            }
        );
    }

    // Updates the mushroom
    update(dt) {
        this.updateMovement(dt)
    }

    /**
	 * Updates the Mushroom's movement.
	 * @param {number} dt - The time passed since the last update.
	 */
	updateMovement(dt) {

		// Apply gravity
		this.verticalSpeed += this.gravity * dt;
		this.position.y += this.verticalSpeed * dt;

		// Move horizontally
		this.position.x += this.direction * this.speed * dt;

		// Check for collisions
		this.checkCollisions();
	}

    /**
     * Checks for collisions with the environment.
     */
    checkCollisions() {
        // Check ground collision
        if (this.onGround()) {
            this.position.y =
                Math.floor(this.position.y / Tile.SIZE) * Tile.SIZE;
            this.verticalSpeed = 0;
        }

        // Check wall collision
        if (this.isCollidingWithWall()) {
            this.direction *= -1; // Reverse direction
        }
    }

    /**
     * Checks if the Mushroom is on the ground.
     * @returns {boolean} True if the Mushroom is on the ground, false otherwise.
     */
    onGround() {
        const bottomTile = Math.floor(
            (this.position.y + this.dimensions.y) / Tile.SIZE
        );
        const leftTile = Math.floor(this.position.x / Tile.SIZE);
        const rightTile = Math.floor(
            (this.position.x + this.dimensions.x - 1) / Tile.SIZE
        );

        return (
            this.map.isSolidTileAt(leftTile, bottomTile) ||
            this.map.isSolidTileAt(rightTile, bottomTile)
        );
    }

    /**
     * Checks if the Mushroom is colliding with a wall.
     * @returns {boolean} True if the Mushroom is colliding with a wall, false otherwise.
     */
    isCollidingWithWall() {
        const topTile = Math.floor(this.position.y / Tile.SIZE);
        const bottomTile = Math.floor(
            (this.position.y + this.dimensions.y - 1) / Tile.SIZE
        );
        const sideTile = Math.floor(
            (this.position.x + (this.direction > 0 ? this.dimensions.x : 0)) /
                Tile.SIZE
        );

        return (
            this.map.isSolidTileAt(sideTile, topTile) ||
            this.map.isSolidTileAt(sideTile, bottomTile)
        );
    }

    /**
	 * Renders the mushroom.
	 */
	render(context) {
        context.save();
        context.globalAlpha = this.flicker
		this.sprite.render(this.position.x, this.position.y);
        context.restore();
	}

    hit() {
        this.isTriggered = true;
    }

}