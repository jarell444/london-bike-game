// Both sheets face east. Call at the character's centre in heading-local space.
export function paintCivilian(ctx, textures, variant, distance = 0) {
  const sheet = variant < 6 ? textures.pedestrians : textures.pedestriansExtra;
  const cell = sheet.width / 3;
  const step = Math.sin(distance * Math.PI / 9);
  ctx.save();
  if (distance) {
    // Alternating trainers lead the rotating shoulders. Faster movement naturally
    // shortens the time between steps without changing the size of the person.
    for (const side of [-1, 1]) {
      const toe = Math.round(6 + side * step * 3);
      ctx.fillStyle = '#16171c';
      ctx.fillRect(toe - 4, side * 3 - 1.5, 5, 3);
      ctx.fillStyle = '#a09c90';
      ctx.fillRect(toe, side * 3 - 1, 1, 2);
    }
    ctx.translate(0, step * .55);
    ctx.rotate(step * .11);
  }
  ctx.drawImage(sheet, variant % 3 * cell, Math.floor(variant % 6 / 3) * cell,
    cell, cell, -10, -10, 20, 20);
  ctx.restore();
}

export function drawCivilian(ctx, textures, person, heading, walking) {
  ctx.save();
  ctx.translate(person.x, person.y);
  ctx.fillStyle = '#080c1255';
  ctx.beginPath();
  ctx.ellipse(1, 2, 7, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(heading);
  paintCivilian(ctx, textures, person.variant, walking ? person.stride : 0);
  ctx.restore();
}
