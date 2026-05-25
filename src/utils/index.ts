import { Graphics } from "pixi.js-legacy";

export type RectCorners = { tl?: boolean; tr?: boolean; br?: boolean; bl?: boolean };

export type DrawRectCornersParams = {
    graphics: Graphics;
    x: number;
    y: number;
    width: number;
    height: number;
    radius: number;
    corners: RectCorners;
};

export function drawRectCorners(params: DrawRectCornersParams) {
    const { graphics, x, y, width, height, radius, corners } = params;
    const calculatedRadius = Math.min(radius, width / 2, height / 2);
    const { tl, tr, br, bl } = corners;

    if (tl && tr && br && bl) {
        graphics.drawRoundedRect(x, y, width, height, calculatedRadius);
        return;
    }
    if (!tl && !tr && !br && !bl) {
        graphics.drawRect(x, y, width, height);
        return;
    }

    if (tl) graphics.moveTo(x + calculatedRadius, y);
    else graphics.moveTo(x, y);

    if (tr) {
        graphics.lineTo(x + width - calculatedRadius, y);
        graphics.arc(x + width - calculatedRadius, y + calculatedRadius, calculatedRadius, -Math.PI / 2, 0);
    } else {
        graphics.lineTo(x + width, y);
    }

    if (br) {
        graphics.lineTo(x + width, y + height - calculatedRadius);
        graphics.arc(x + width - calculatedRadius, y + height - calculatedRadius, calculatedRadius, 0, Math.PI / 2);
    } else {
        graphics.lineTo(x + width, y + height);
    }

    if (bl) {
        graphics.lineTo(x + calculatedRadius, y + height);
        graphics.arc(x + calculatedRadius, y + height - calculatedRadius, calculatedRadius, Math.PI / 2, Math.PI);
    } else {
        graphics.lineTo(x, y + height);
    }

    if (tl) {
        graphics.lineTo(x, y + calculatedRadius);
        graphics.arc(x + calculatedRadius, y + calculatedRadius, calculatedRadius, Math.PI, Math.PI * 1.5);
    } else {
        graphics.lineTo(x, y);
    }

    graphics.closePath();
}