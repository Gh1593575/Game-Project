/* The Game Project */

var gameChar_x;
var gameChar_y;
var floorPos_y;

// Character state
var isLeft = false;
var isRight = false;
var isFalling = false;
var isPlummeting = false;

// Gameplay tuning constants
var velocityY = 0;
var MOVE_SPEED = 4;
var JUMP_SPEED = 11;
var GRAVITY = 0.6;
var FALL_SPEED = 8;
var PICKUP_DIST = 40;
var CHAR_MID_Y = 50;

// World objects
var trees_x;
var canyons;
var collectables;
var clouds;
var cameraPosX = 0;

// Scene palette
var BACK = '#4D527B';
var MID = '#31355C';
var FRONT = '#1E213D';
var GROUND = '#16192B';
var KERB = '#525A78';
var BLACK = '#000000';
var HAZE_END = 440;

// Character palette
var BLUE = '#0b5a7e';
var GRAY = '#9b9b9d';
var YEL = '#f8c610';
var SKIN = '#fbc99a';

// Scale settings
var charScale = 0.1;
var treeScale = 0.75;

// Initialize canvas and world
function setup() {
	var i;
	var j;
	var cloudX;
	var cloudY;
	var size;
	var scl;
	var count;
	var progress;
	var bulge;
	var puffs;

	createCanvas(1024, 576);
	floorPos_y = 514;
	gameChar_x = width / 2;
	gameChar_y = floorPos_y;
	trees_x = [-420, 180, 820, 1420, 2020];
	canyons = [
		{ x_pos: -320, width: 75 },
		{ x_pos: 600, width: 70 },
		{ x_pos: 1515, width: 75 }
	];
	collectables = [
		{ x_pos: -450, y_pos: 380, size: 70, isFound: false },
		{ x_pos: -150, y_pos: 460, size: 70, isFound: false },
		{ x_pos: 260, y_pos: 460, size: 70, isFound: false },
		{ x_pos: 635, y_pos: 385, size: 70, isFound: false }, // Over canyon
		{ x_pos: 960, y_pos: 380, size: 70, isFound: false },
		{ x_pos: 1150, y_pos: 460, size: 70, isFound: false },
		{ x_pos: 1550, y_pos: 380, size: 70, isFound: false }
	];

	// Generate drifting clouds
	clouds = [];
	for (i = 0; i < 16; i++) {
		cloudX = -600 + i * 140 + random(-50, 50);
		cloudY = random(60, 210);
		size = random(120, 240);
		scl = size / 220;
		count = floor(random(8, 14));
		puffs = [];

		for (j = 0; j < count; j++) {
			progress = j / (count - 1);
			bulge = sin(progress * PI); // Taller middle puffs
			puffs.push({
				offsetX: (progress - 0.5) * size + random(-15, 15) * scl,
				offsetY: random(-18, 12) * scl - bulge * 20 * scl,
				diameter: random(50, 90) * scl * (0.6 + bulge * 0.6),
				opacity: random(70, 255)
			});
		}

		clouds.push({
			x_pos: cloudX,
			y_pos: cloudY,
			size: size,
			speed: random(0.1, 0.5) * scl,
			puffs: puffs
		});
	}
}

// Main game loop
function draw() {
	var i;

	noStroke();

	// Center camera horizontally
	cameraPosX = gameChar_x - width / 2;

	drawSky();

	// Camera scrolling layers
	push();
	translate(-cameraPosX, 0);

	drawClouds();
	drawCity();

	// Ground and kerb
	fill(GROUND);
	rect(cameraPosX, floorPos_y, width, height - floorPos_y);
	fill(KERB);
	rect(cameraPosX, floorPos_y, width, 5);

	for (i = 0; i < canyons.length; i++) {
		drawCanyon(canyons[i]);
	}

	for (i = 0; i < trees_x.length; i++) {
		drawTree(trees_x[i]);
	}

	// Draw uncollected coins
	for (i = 0; i < collectables.length; i++) {
		if (collectables[i].isFound == false) {
			drawCollectable(collectables[i]);
		}
	}

	drawCharacter();

	pop();

	// Horizontal movement
	if (isLeft) {
		gameChar_x -= MOVE_SPEED;
	}
	if (isRight) {
		gameChar_x += MOVE_SPEED;
	}

	// Jump and gravity
	if (!isPlummeting) {
		gameChar_y += velocityY;
		if (gameChar_y < floorPos_y) {
			velocityY += GRAVITY;
			isFalling = true;
		} else {
			gameChar_y = floorPos_y;
			velocityY = 0;
			isFalling = false;
		}
	}

	// Collectable pickup check
	for (i = 0; i < collectables.length; i++) {
		if (dist(gameChar_x, gameChar_y - CHAR_MID_Y, collectables[i].x_pos, collectables[i].y_pos) < PICKUP_DIST) {
			collectables[i].isFound = true;
		}
	}

	// Canyon fall trigger
	for (i = 0; i < canyons.length; i++) {
		if (gameChar_x > canyons[i].x_pos && gameChar_x < canyons[i].x_pos + canyons[i].width && gameChar_y >= floorPos_y) {
			isPlummeting = true;
			isLeft = false;
			isRight = false;
		}
	}

	// Apply canyon fall
	if (isPlummeting) {
		gameChar_y += FALL_SPEED;
	}
}

// Handle movement keys
function keyPressed() {
	if ((keyCode == LEFT_ARROW || keyCode == 65) && !isPlummeting) {
		isLeft = true;
	}
	if ((keyCode == RIGHT_ARROW || keyCode == 68) && !isPlummeting) {
		isRight = true;
	}
	if ((keyCode == UP_ARROW || keyCode == 87) && !isFalling && !isPlummeting) {
		velocityY = -JUMP_SPEED;
		isFalling = true;
	}
}

// Stop horizontal movement
function keyReleased() {
	if (keyCode == LEFT_ARROW || keyCode == 65) {
		isLeft = false;
	}
	if (keyCode == RIGHT_ARROW || keyCode == 68) {
		isRight = false;
	}
}

// Sky, stars, and moon
function drawSky() {
	var stops = [
		[0, '#12122b'],
		[200, '#1b1b3d'],
		[290, '#55556b'],
		[370, '#9a9aa8'],
		[HAZE_END, '#e6e6ec']
	];
	var rowY;
	var i;
	var skyColor;
	var starY;
	var moonX = 512;
	var moonY = 215;
	var moonRadius = 150;
	var moonGlow;

	// Vertical sky gradient
	for (rowY = 0; rowY <= HAZE_END + 2; rowY++) {
		skyColor = color(stops[stops.length - 1][1]);
		for (i = 0; i < stops.length - 1; i++) {
			if (rowY >= stops[i][0] && rowY <= stops[i + 1][0]) {
				skyColor = lerpColor(
					color(stops[i][1]),
					color(stops[i + 1][1]),
					(rowY - stops[i][0]) / (stops[i + 1][0] - stops[i][0])
				);
			}
		}
		stroke(skyColor);
		line(0, rowY, width, rowY);
	}
	noStroke();

	// Seeded night stars
	randomSeed(7);
	for (i = 0; i < 320; i++) {
		starY = pow(random(), 1.6) * 400;
		fill(255, map(starY, 0, 400, 255, 90));
		ellipse(random(width), starY, random(1.2, 2.6));
	}

	// Glowing moon halo
	moonGlow = drawingContext.createRadialGradient(moonX, moonY, moonRadius - 3, moonX, moonY, moonRadius + 80);
	moonGlow.addColorStop(0, 'rgba(255,255,255,0.75)');
	moonGlow.addColorStop(0.25, 'rgba(255,255,255,0.35)');
	moonGlow.addColorStop(1, 'rgba(255,255,255,0)');
	drawingContext.fillStyle = moonGlow;
	ellipse(moonX, moonY, (moonRadius + 80) * 2);
	fill(255);
	ellipse(moonX, moonY, moonRadius * 2);
}

// Draw drifting clouds
function drawClouds() {
	var i;
	var j;
	var cloud;
	var puff;

	noStroke();

	for (i = 0; i < clouds.length; i++) {
		cloud = clouds[i];

		for (j = 0; j < cloud.puffs.length; j++) {
			puff = cloud.puffs[j];
			fill(90, 90, 150, puff.opacity);
			circle(cloud.x_pos + puff.offsetX, cloud.y_pos + puff.offsetY, puff.diameter);
		}

		// Wrap clouds around camera
		cloud.x_pos += cloud.speed;
		if (cloud.x_pos > cameraPosX + width + 600) {
			cloud.x_pos -= width + 1200;
		} else if (cloud.x_pos < cameraPosX - 600) {
			cloud.x_pos += width + 1200;
		}
	}
}

// Repeating city skyline
function drawCity() {
	var backRects = [
		[0, 880, 2048, 150],
		[500, 435, 166, 595],
		[700, 174, 190, 856],
		[1235, 527, 175, 34],
		[1211, 560, 164, 470],
		[1521, 311, 179, 719]
	];
	var backQuads = [
		[0, 545, 117, 567, 117, 1030, 0, 1030],
		[478, 466, 500, 435, 500, 1030, 478, 1030],
		[890, 174, 937, 210, 937, 1030, 890, 1030],
		[1211, 560, 1235, 527, 1235, 560, 1211, 561],
		[1955, 518, 2048, 532, 2048, 1030, 1955, 1030]
	];
	var midRects = [
		[63, 737, 143, 293], [81, 724, 107, 14], [248, 658, 147, 372],
		[319, 480, 6, 50], [465, 670, 180, 360], [708, 452, 189, 578],
		[772, 749, 228, 281], [987, 392, 153, 638], [975, 725, 175, 305],
		[1327, 736, 108, 294], [1377, 591, 6, 45], [1514, 561, 193, 469],
		[1768, 776, 158, 254], [1804, 752, 35, 25], [1926, 683, 122, 347]
	];
	var frontRects = [
		[0, 841, 59, 189], [59, 886, 147, 144], [124, 870, 53, 17],
		[206, 940, 64, 90], [269, 838, 45, 192], [310, 824, 268, 206],
		[519, 790, 29, 35], [676, 869, 55, 161], [731, 858, 180, 172],
		[1112, 844, 273, 186], [1247, 821, 102, 24], [1459, 879, 287, 151],
		[1746, 978, 80, 52], [1905, 851, 143, 179]
	];
	var windows = [
		[31, 910], [68, 910], [70, 645], [121, 955], [157, 955], [158, 794],
		[269, 679], [332, 752], [360, 752], [488, 708], [494, 862], [504, 488],
		[531, 862], [581, 589], [603, 708], [603, 844], [733, 490], [761, 217],
		[763, 490], [825, 618], [835, 344], [838, 817], [855, 618], [872, 266],
		[921, 776], [957, 776], [1017, 435], [1046, 488], [1091, 580], [1091, 634],
		[1142, 880], [1179, 880], [1242, 588], [1291, 640], [1333, 997], [1403, 784],
		[1493, 915], [1529, 915], [1540, 598], [1540, 642], [1551, 348], [1575, 598],
		[1575, 642], [1595, 458], [1632, 789], [1640, 388], [1666, 789], [1794, 805],
		[1938, 883], [1951, 719], [1973, 883], [1990, 770], [1991, 611]
	];
	var drawRects = function (list) {
		var k;
		for (k = 0; k < list.length; k++) {
			rect(list[k][0], list[k][1], list[k][2], list[k][3]);
		}
	};
	var first = floor(cameraPosX / width);
	var tile;
	var i;
	var wait;
	var step;

	for (tile = first; tile <= first + 1; tile++) {
		push();
		translate(tile * width, 0);
		scale(0.5);

		// Far skyline layer
		fill(BACK);
		drawRects(backRects);
		for (i = 0; i < backQuads.length; i++) {
			quad(
				backQuads[i][0], backQuads[i][1], backQuads[i][2], backQuads[i][3],
				backQuads[i][4], backQuads[i][5], backQuads[i][6], backQuads[i][7]
			);
		}

		// Middle skyline layer
		fill(MID);
		drawRects(midRects);
		arc(322, 660, 119, 264, PI, TWO_PI);
		arc(1381, 738, 98, 214, PI, TWO_PI);

		// Front skyline layer
		fill(FRONT);
		drawRects(frontRects);

		// Flickering building windows
		for (i = 0; i < windows.length; i++) {
			wait = 600 + (i * 173) % 900;
			step = floor(frameCount / wait) + i;
			if (step % 3 != 0) {
				fill('#ffc857');
			} else {
				fill(255, 200, 87, 35);
			}
			rect(windows[i][0], windows[i][1], 13, 21);
		}

		pop();
	}
}

// Canyon gap
function drawCanyon(canyon) {
	noStroke();
	fill('#07071a');
	rect(canyon.x_pos, floorPos_y, canyon.width, height - floorPos_y);

	// Highlighted vertical edges
	fill(KERB);
	rect(canyon.x_pos - 5, floorPos_y, 5, height - floorPos_y);
	rect(canyon.x_pos + canyon.width, floorPos_y, 5, height - floorPos_y);
}

// Street lamp
function drawTree(lampX) {
	var drawShape = function (colour, extra) {
		fill(colour);
		stroke(colour);
		strokeWeight(extra);
		strokeJoin(ROUND);
		if (extra == 0) {
			noStroke();
		}

		quad(149, 483, 195, 483, 208, 507, 136, 507); // Lamp foot
		rect(150, 314, 44, 170, 2); // Lower column
		rect(155, 309, 34, 10, 2); // Lower collar
		rect(162, 160, 20, 150); // Upper pole
		rect(149, 147, 45, 13, 2); // Upper collar

		// Curved neck arm
		noFill();
		stroke(colour);
		strokeWeight(17 + extra);
		strokeCap(SQUARE);
		bezier(172, 148, 172, 108, 156, 82, 120, 70);

		// Tilted lamp head
		fill(colour);
		strokeWeight(extra);
		if (extra == 0) {
			noStroke();
		}
		push();
		translate(63, 51);
		rotate(0.3);
		rect(-62, -12, 124, 23, 11);
		pop();
	};

	push();
	translate(lampX, floorPos_y);
	scale(treeScale * 0.68);
	translate(-172, -507);

	// Lamp light cone
	noStroke();
	fill(255, 220, 90, 22);
	quad(8, 52, 108, 84, 133, 507, -173, 507);
	quad(23, 57, 93, 79, 85, 507, -132, 507);
	quad(38, 62, 78, 74, 36, 507, -90, 507);

	// Outer silhouette outline
	drawShape('#14162b', 8);

	// Glowing lamp strip
	noStroke();
	push();
	translate(62, 51);
	rotate(0.3);
	fill('#ffd21f');
	rect(-58, 5, 110, 12, 5);
	pop();

	// Main lamp body
	drawShape('#30384d', 0);

	// Warm side highlights
	noStroke();
	fill('#6b604c');
	rect(154, 316, 5, 166);
	rect(164, 162, 4, 146);
	rect(151, 150, 41, 3);
	rect(157, 311, 30, 2);
	quad(151, 486, 156, 486, 147, 504, 141, 504);
	push();
	translate(63, 51);
	rotate(0.3);
	rect(-54, -9, 90, 3, 2);
	pop();

	// Cool shadow side
	fill('#212838');
	rect(180, 316, 12, 166);
	rect(176, 162, 5, 146);

	// Curved neck highlight
	noFill();
	stroke('#474c4f');
	strokeWeight(3);
	bezier(167, 147, 167, 111, 153, 87, 120, 75);

	pop();
}

// Bobbing gold coin
function drawCollectable(item) {
	var bob = sin(frameCount * 0.06 + item.x_pos * 0.01) * 6;
	var studs = [[340, 70], [340, 458], [72.5, 264], [607.5, 264]];
	var i;

	push();
	translate(item.x_pos, item.y_pos + bob);
	scale(item.size / 590);
	translate(-340, -264);

	// Outer coin rim
	fill('#f5b52a');
	stroke('#0c0b0d');
	strokeWeight(10);
	ellipse(340, 264, 580, 428);
	noStroke();

	// Top rim highlight
	fill('#fce58a');
	beginShape();
	vertex(55, 264);
	bezierVertex(55, 150, 182, 55, 340, 55);
	bezierVertex(420, 55, 492, 79, 545, 119);
	bezierVertex(490, 92, 420, 78, 340, 80);
	bezierVertex(195, 80, 80, 160, 68, 270);
	endShape(CLOSE);

	// Bottom rim shadow
	fill('#e89a22');
	beginShape();
	vertex(625, 264);
	bezierVertex(625, 378, 498, 473, 340, 473);
	bezierVertex(250, 473, 170, 442, 118, 393);
	bezierVertex(175, 430, 250, 448, 340, 448);
	bezierVertex(485, 448, 603, 368, 612, 258);
	endShape(CLOSE);

	// Inner recessed face
	fill('#e99a20');
	stroke('#a9561a');
	strokeWeight(6);
	ellipse(340, 264, 490, 348);
	fill('#f8cc30');
	stroke('#b8661c');
	strokeWeight(4);
	ellipse(340, 264, 446, 306);

	drawBatEmblem(340, 264, 400, '#f8cc30');

	// Decorative rim studs
	for (i = 0; i < studs.length; i++) {
		fill('#f8c22c');
		stroke('#a9561a');
		strokeWeight(4);
		circle(studs[i][0], studs[i][1], 24);
		noStroke();
		fill('#fdf0a0');
		circle(studs[i][0] - 3, studs[i][1] - 3, 8);
	}

	pop();
}

// Reusable bat emblem
function drawBatEmblem(centerX, centerY, emblemWidth, bgColour) {
	var mirror = function (shape) {
		shape();
		push();
		translate(858, 0);
		scale(-1, 1);
		shape();
		pop();
	};

	push();
	translate(centerX, centerY);
	scale(emblemWidth / 687);
	translate(-429, -300);
	noStroke();

	fill(BLACK);
	ellipse(430, 301, 687, 378);

	// Head and ears
	fill(bgColour);
	rect(379, 96, 100, 38);
	mirror(function () {
		fill(BLACK);
		beginShape();
		vertex(383, 98);
		bezierVertex(386, 118, 396, 130, 408, 134);
		vertex(431, 134);
		vertex(431, 170);
		vertex(360, 170);
		vertex(360, 134);
		endShape(CLOSE);
	});

	// Upper wing cutouts
	mirror(function () {
		fill(bgColour);
		beginShape();
		vertex(383, 98);
		bezierVertex(380, 150, 372, 200, 350, 225);
		bezierVertex(330, 245, 285, 240, 268, 210);
		bezierVertex(255, 180, 275, 140, 300, 115);
		vertex(300, 98);
		endShape(CLOSE);
	});

	// Lower scalloped cutouts
	mirror(function () {
		fill(bgColour);
		beginShape();
		vertex(245, 457);
		bezierVertex(228, 435, 205, 412, 213, 388);
		bezierVertex(222, 358, 262, 350, 285, 370);
		bezierVertex(298, 382, 302, 395, 305, 402);
		bezierVertex(310, 378, 330, 362, 355, 368);
		bezierVertex(380, 376, 395, 405, 408, 438);
		bezierVertex(417, 458, 423, 472, 430, 487);
		vertex(430, 505);
		vertex(250, 490);
		endShape(CLOSE);
	});

	pop();
}

// Select and transform character
function drawCharacter() {
	var moving = isLeft || isRight;
	var facing = 1;
	var jumping = moving ? isFalling : (isFalling || isPlummeting);

	if (isRight && !isLeft) {
		facing = -1;
	}

	push();
	translate(gameChar_x, gameChar_y);
	scale(charScale * facing, charScale);
	translate(-370, -1146);
	stroke(0);
	strokeWeight(22);
	strokeJoin(ROUND);

	if (moving) {
		drawSide(jumping);
	} else {
		drawFront(jumping);
	}

	pop();
}

// Front character pose
function drawFront(jumping) {
	var both = function (shape) {
		shape();
		push();
		translate(740, 0);
		scale(-1, 1);
		shape();
		pop();
	};
	var cape = function () {
		beginShape();
		vertex(250, 790);
		bezierVertex(120, 815, 50, 900, 48, 1000);
		bezierVertex(48, 1045, 54, 1075, 62, 1100);
		bezierVertex(105, 1092, 140, 1068, 190, 1040);
		vertex(250, 1040);
		endShape(CLOSE);
	};
	var rotated = function (rectX, rectY, rectWidth, rectHeight, cornerRadius) {
		both(function () {
			push();
			rotate(0.45);
			translate(400, -180);
			rect(rectX, rectY, rectWidth, rectHeight, cornerRadius);
			pop();
		});
	};
	var torso = function () {
		fill(GRAY);
		beginShape();
		vertex(225, 710);
		vertex(515, 710);
		vertex(565, 955);
		vertex(175, 955);
		endShape(CLOSE);
	};
	var shoulders = function () {
		fill(GRAY);
		both(function () {
			if (jumping) {
				push();
				translate(210, 790);
				rotate(0.5);
				translate(-210, -790);
				rect(230, 720, -230, 120, 20);
				pop();
			} else {
				beginShape();
				vertex(100, 792);
				vertex(222, 710);
				vertex(200, 805);
				vertex(180, 848);
				endShape(CLOSE);
			}
		});
	};
	var cowl = function () {
		beginShape();
		vertex(150, 285);
		bezierVertex(145, 200, 125, 130, 105, 112);
		bezierVertex(80, 140, 50, 300, 48, 470);
		bezierVertex(48, 620, 200, 712, 370, 712);
		bezierVertex(540, 712, 692, 620, 692, 470);
		bezierVertex(690, 300, 660, 140, 635, 112);
		bezierVertex(615, 130, 595, 200, 590, 285);
		bezierVertex(530, 235, 450, 215, 370, 215);
		bezierVertex(290, 215, 210, 235, 150, 285);
		endShape(CLOSE);
	};
	var pouchX;

	// Flowing cape
	fill(BLUE);
	both(function () {
		cape();
		if (jumping) {
			push();
			translate(120, 0);
			cape();
			pop();
		}
	});

	// Boots and legs
	fill(BLUE);
	if (jumping) {
		rotated(170, 1070, 190, 100, 45);
	} else {
		rect(170, 1070, 190, 100, 45);
		rect(378, 1070, 190, 100, 45);
	}
	fill(GRAY);
	if (jumping) {
		rotated(170, 930, 200, 150, 20);
	} else {
		rect(170, 950, 400, 130, 20);
	}

	// Trunks trim
	noStroke();
	fill(BLUE);
	beginShape();
	vertex(170, 952);
	vertex(570, 952);
	vertex(570, 978);
	bezierVertex(500, 985, 430, 990, 370, 1015);
	bezierVertex(310, 990, 240, 985, 170, 978);
	endShape(CLOSE);
	stroke(0);
	strokeWeight(9);
	noFill();
	beginShape();
	vertex(170, 978);
	bezierVertex(240, 985, 310, 990, 370, 1015);
	bezierVertex(430, 990, 500, 985, 570, 978);
	endShape();
	if (!jumping) {
		strokeWeight(18);
		line(370, 1015, 370, 1070);
	}

	// Gloves
	stroke(0);
	strokeWeight(22);
	fill(BLUE);
	both(function () {
		if (jumping) {
			circle(5, 666, 140);
		} else {
			circle(120, 860, 125);
		}
	});

	if (jumping) {
		shoulders();
		torso();
	} else {
		torso();
		shoulders();
	}

	// Utility belt
	fill(0);
	noStroke();
	rect(165, 906, 410, 54);
	fill(YEL);
	for (pouchX = 170; pouchX < 575; pouchX += 41) {
		if (pouchX > 320 && pouchX < 410) {
			continue;
		}
		rect(pouchX, 914, 30, 38);
	}
	stroke(0);
	strokeWeight(8);
	fill(YEL);
	rect(338, 904, 64, 58, 4);
	noFill();
	strokeWeight(7);
	rect(352, 918, 36, 30);

	drawBatEmblem(370, 815, 210, GRAY);

	// Front head and cowl
	stroke(0);
	strokeWeight(22);
	fill(BLUE);
	cowl();

	noStroke();
	fill(0);
	ellipse(370, 485, 455, 380);
	rect(145, 460, 450, 203);

	// White eyes
	fill(255);
	both(function () {
		beginShape();
		vertex(150, 508);
		bezierVertex(190, 505, 235, 515, 266, 532);
		vertex(250, 566);
		bezierVertex(210, 572, 175, 572, 160, 568);
		endShape(CLOSE);
	});

	// Exposed jaw
	fill(SKIN);
	beginShape();
	vertex(160, 650);
	vertex(212, 598);
	bezierVertex(270, 614, 330, 628, 370, 628);
	bezierVertex(410, 628, 470, 614, 528, 598);
	vertex(580, 650);
	bezierVertex(540, 735, 200, 710, 160, 650);
	endShape(CLOSE);

	noFill();
	stroke(0);
	strokeWeight(22);
	cowl();
}

// Side character pose
function drawSide(jumping) {
	var drawArm = function (raised) {
		stroke(0);
		strokeWeight(22);
		fill(BLUE);
		push();
		if (raised) {
			translate(1100, 350);
			rotate(1.5);
		}
		circle(180, 990, 120);
		push();
		translate(570, -40);
		rotate(0.7);
		fill(GRAY);
		rect(322, 740, 106, 270, 40);
		pop();
		pop();
	};
	var cowl = function () {
		beginShape();
		vertex(290, 262);
		bezierVertex(280, 200, 300, 140, 330, 112);
		bezierVertex(380, 150, 430, 200, 450, 262);
		bezierVertex(600, 280, 680, 400, 670, 520);
		bezierVertex(660, 650, 540, 712, 400, 712);
		bezierVertex(250, 712, 130, 660, 100, 540);
		bezierVertex(80, 440, 150, 330, 290, 262);
		endShape(CLOSE);
	};
	var pouchX;

	// Flowing cape
	fill(BLUE);
	push();
	translate(0, -60);
	beginShape();
	vertex(430, 780);
	bezierVertex(540, 790, 620, 900, 640, 1000);
	bezierVertex(650, 1050, 650, 1080, 650, 1100);
	bezierVertex(600, 1095, 540, 1070, 480, 1040);
	vertex(430, 1040);
	endShape(CLOSE);
	pop();

	// Far cowl ear
	beginShape();
	vertex(380, 270);
	bezierVertex(390, 200, 410, 150, 440, 125);
	bezierVertex(470, 160, 500, 210, 520, 285);
	endShape(CLOSE);

	// Boots
	if (jumping) {
		push();
		translate(-570, 650);
		rotate(-0.8);
		rect(310, 1110, 190, 100, 45);
		pop();
	} else {
		rect(310, 1135, 190, 100, 45);
	}
	push();
	translate(485, 40);
	rotate(0.45);
	rect(170, 1070, 190, 100, 45);
	pop();

	// Legs
	fill(GRAY);
	if (jumping) {
		push();
		translate(-570, 650);
		rotate(-0.8);
		rect(330, 930, 150, 190, 30);
		pop();
	} else {
		rect(330, 960, 150, 190, 20);
	}
	push();
	translate(390, 0);
	rotate(0.4);
	rect(250, 900, 150, jumping ? 200 : 190, 20);
	pop();

	// Trunks trim
	noStroke();
	fill(BLUE);
	beginShape();
	vertex(272, 952);
	vertex(468, 952);
	vertex(468, 978);
	bezierVertex(430, 985, 400, 990, 370, 1005);
	bezierVertex(340, 990, 310, 985, 272, 978);
	endShape(CLOSE);
	stroke(0);
	strokeWeight(9);
	noFill();
	beginShape();
	vertex(272, 978);
	bezierVertex(310, 985, 340, 990, 370, 1005);
	bezierVertex(400, 990, 430, 985, 468, 978);
	endShape();

	// Torso
	strokeWeight(22);
	fill(GRAY);
	beginShape();
	vertex(285, 712);
	vertex(455, 712);
	vertex(480, 955);
	vertex(262, 955);
	endShape(CLOSE);

	// Utility belt
	fill(0);
	noStroke();
	rect(262, 906, 220, 54);
	fill(YEL);
	for (pouchX = 300; pouchX < 470; pouchX += 41) {
		rect(pouchX, 914, 30, 38);
	}
	stroke(0);
	strokeWeight(8);
	fill(YEL);
	rect(246, 904, 50, 58, 4);
	noFill();
	strokeWeight(7);
	rect(258, 918, 26, 30);

	// Layer arm behind head
	if (!jumping) {
		drawArm(false);
	}

	// Side head and cowl
	stroke(0);
	strokeWeight(22);
	fill(BLUE);
	cowl();

	noStroke();
	fill(0);
	ellipse(255, 495, 330, 350);
	rect(268, 460, 151, 239);

	// White eye
	fill(255);
	beginShape();
	vertex(135, 535);
	vertex(262, 503);
	vertex(255, 545);
	vertex(150, 565);
	endShape(CLOSE);

	// Exposed jaw
	fill(SKIN);
	beginShape();
	vertex(114, 600);
	bezierVertex(180, 625, 300, 630, 370, 615);
	vertex(400, 691);
	bezierVertex(350, 715, 200, 675, 160, 650);
	endShape(CLOSE);

	noFill();
	stroke(0);
	strokeWeight(22);
	cowl();

	// Layer arm over head
	if (jumping) {
		drawArm(true);
	}
}
