const { 
  Engine, 
  Render, 
  World, 
  Bodies 
} = Matter;

var modeLevel = 0
var size = 100
var blockStatic = false
var onGridMode = false
var onEraserMode = false
const engine = Engine.create();
const world = engine.world;
const render = Render.create({
  element: document.body,
  engine: engine,
  options: {
    width: 1920,
    height: 1080,
    wireframes: false, // set true to see outlines only
    background: "#111"
  }
});

Render.run(render);
Engine.run(engine);

function randomColor() {
  return `hsl(${Math.random() * 360}, 70%, 50%)`;
}
function randomSize() {
	return Math.random() * 40 + 40;
}
function ToWorldGrid(n)
{
	if (!onGridMode) { return n; }
	return Math.round(n/(size/2))*(size/2)
}
function GetScalingFactor(original, target)
{
	return target/original;
}

const ground = Bodies.rectangle(720, 740, 2040, 80, {
	isStatic: true,
	label: "ground",
	render: {
		fillStyle: "white",
		zIndex: -1
	}
});
const modeButton = Bodies.rectangle(50, 50, 100, 100, {
	isStatic: true,
	isSensor: true,
	label: "mode",
	render: {
		fillStyle: "yellow",
		zIndex: 10,
		sprite: {
			texture: "squareClipart.png",
			xScale: GetScalingFactor(225, 100),
			yScale: GetScalingFactor(225, 100)
		}
	}
});
const clearButton = Bodies.rectangle(150, 50, 100, 100, {
	isStatic: true,
	isSensor: true,
	label: "clear",
	render: {
		fillStyle: "red",
		zIndex: 10,
		sprite: {
			texture: "trashClipart.png",
			xScale: GetScalingFactor(225, 100),
			yScale: GetScalingFactor(225, 100)
		}
	}
});
const sizeButton = Bodies.rectangle(250, 50, 100, 100, {
	isStatic: true,
	isSensor: true,
	label: "size",
	baseScale: 100,
	render: {
		fillStyle: "green",
		zIndex: 10,
		sprite: {
			texture: "enlargeClipart.png",
			xScale: GetScalingFactor(225, 100),
			yScale: GetScalingFactor(225, 100)
		}
	}
});
const staticButton = Bodies.rectangle(350, 50, 100, 100, {
	isStatic: true,
	isSensor: true,
	label: "static",
	render: {
		fillStyle: "white",
		zIndex: 10,
		sprite: {
			texture: "boxdownClipart.png",
			xScale: GetScalingFactor(225, 100),
			yScale: GetScalingFactor(225, 100)
		}
	}
});
const gridMode = Bodies.rectangle(450, 50, 100, 100, {
	isStatic: true,
	isSensor: true,
	label: "gridMode",
	baseScale: 100,
	render: {
		fillStyle: "blue",
		zIndex: 10,
		sprite: {
			texture: "gridClipart.png",
			xScale: GetScalingFactor(225, 100),
			yScale: GetScalingFactor(225, 100)
		}
	}
});
const eraserButton = Bodies.rectangle(550, 50, 100, 100, {
	isStatic: true,
	isSensor: true,
	label: "eraser",
	baseScale: 100,
	render: {
		fillStyle: "red",
		zIndex: 10,
		sprite: {
			texture: "eraserClipart.png",
			xScale: GetScalingFactor(225, 100),
			yScale: GetScalingFactor(225, 100)
		}
	}
});
const guide = Bodies.rectangle(25, 125, 50, 50, {
	isStatic: true,
	isSensor: true,
	label: "guide",
	render: {
		fillStyle: "white",
		zIndex: 10,
		sprite: {
			texture: "bookClipart.png",
			xScale: GetScalingFactor(225, 50),
			yScale: GetScalingFactor(225, 50)
		}
	}
});
const pauseButton = Bodies.rectangle(125, 125, 50, 50, {
	isStatic: true,
	isSensor: true,
	label: "pause",
	render: {
		fillStyle: "white",
		zIndex: 10
	}
});

const placePreview = Bodies.rectangle(-100, -100, 100, 100, {
	isStatic: true,
	isSensor: true,
	label: "preview",
	render: {
		fillStyle: "white",
		opacity: 0.5,
		zIndex: 9
	}
});

World.add(world, [ground, guide, pauseButton, modeButton, clearButton, sizeButton, staticButton, gridMode, eraserButton, placePreview]);

const mouse = Matter.Mouse.create(render.canvas);
const mouseConstraint = Matter.MouseConstraint.create(engine, {
  mouse: mouse
});

World.add(world, mouseConstraint);
render.mouse = mouse;

render.canvas.addEventListener("mousemove", event => {
	const mousePosition = mouse.position;
	const bodies = Matter.Composite.allBodies(world);
	const hoveredBodies = Matter.Query.point(bodies, mouse.position);
	
	var valid = true
	hoveredBodies.forEach(function(value, index, arr)
	{
		if (value.label != "preview")
		{
			valid = false
		}
	});
	
	if (valid)
	{
		var placeX = ToWorldGrid(mousePosition.x);
		var placeY = ToWorldGrid(mousePosition.y);
		
		Matter.Body.setPosition(placePreview, {x: placeX, y: placeY});
	}else
	{
		Matter.Body.setPosition(placePreview, {x: -100, y: -100})
	}
});

render.canvas.addEventListener("mousedown", event => {
	const mousePosition = mouse.position;
	const bodies = Matter.Composite.allBodies(world);
	const hoveredBodies = Matter.Query.point(bodies, mouse.position);

	var valid = true
	hoveredBodies.forEach(function(value, index, arr)
	{
		if (value.label != "preview")
		{
			valid = false
		}
	});
	
	if (onEraserMode)
	{
		const collidedBodies = Matter.Query.collides(placePreview, bodies);
	
		collidedBodies.forEach(function(value, index, arr)
		{
			if (value.bodyB.label == "mouseMade")
			{
				Matter.World.remove(world, value.bodyB);
			}
		});
	}
	else
	{
		if (valid && mousePosition.y > 0)
		{
			var placeX = ToWorldGrid(mousePosition.x);
			var placeY = ToWorldGrid(mousePosition.y);
			
			if (modeLevel == 0)
			{
				const body = Matter.Bodies.rectangle(
				placeX,
				placeY,
				size,
				size,
				{
					label: "mouseMade",
					isStatic: blockStatic,
					render: {
						fillStyle: randomColor(),
						zIndex: 1
					}
				}
			);
			Matter.World.add(world, body);
			}
			else if (modeLevel == 1)
			{
				const body = Matter.Bodies.circle(
				placeX,
				placeY,
				size/2,
				{
					label: "mouseMade",
					isStatic: blockStatic,
					render: {
						fillStyle: randomColor(),
						zIndex: 1
					}
				}
				);
				Matter.World.add(world, body);
			}
		
		}
	}
});

render.canvas.addEventListener("mousedown", event => {
  const mousePosition = mouse.position;
  const bodies = Matter.Composite.allBodies(world);
  const hoveredBodies = Matter.Query.point(bodies, mouse.position);

  hoveredBodies.forEach(function(value, index, arr) {
	if (value.label == "mode")
	{
		modeLevel += 1;
		if (modeLevel > 1)
		{
			modeLevel = 0;
		}
		if (modeLevel == 1)
		{
			value.render.sprite.texture = "circleClipart.png"
		}
		else
		{
			value.render.sprite.texture = "squareClipart.png"
		}
	}		
	else if (value.label == "clear")
	{
		if (confirm("Are you sure you want to delete ALL objects?"))
		{
			const bodies = Matter.Composite.allBodies(world);

			bodies.forEach(body => {
				if (body.label == "mouseMade") {
					Matter.World.remove(world, body);
				}
			});
		}
	}
	else if (value.label == "size")
	{
		size += 10;
		if (size > 100)
		{
			size = 20;
		}
		
		const factor = size / value.baseScale;
		value.render.sprite.xScale = GetScalingFactor(225, size);
		value.render.sprite.yScale = GetScalingFactor(225, size);
		Matter.Body.scale(placePreview, factor, factor)
		value.baseScale = size;
	}
	else if (value.label == "static")
	{
		blockStatic = !blockStatic;
		
		if (blockStatic)
		{
			value.render.fillStyle = "grey"
			value.render.sprite.texture = "snowflakeClipart.png"
		}
		else
		{
			value.render.fillStyle = "white"
			value.render.sprite.texture = "boxdownClipart.png"
		}
	}
	else if (value.label == "gridMode")
	{
		onGridMode = !onGridMode;
	}
	else if (value.label == "eraser")
	{
		onEraserMode = !onEraserMode
		if (onEraserMode)
		{
			placePreview.render.fillStyle = "red";
		}
		else
		{
			placePreview.render.fillStyle = "white";
		}
	}
	else if (value.label == "guide")
	{
		confirm("Yellow/Green Button - Switch between square and circle \nRed Button - Clear all Objects \nDark Green - Set Object Size \nWhite/Grey - Set Object Static (Static mean it doens't move) \nBlue - Enter Grid Mode \nDark Red - Enter Erasure Mode");
	}
	else if (value.label == "pause")
	{
		if (engine.timing.timeScale > 0)
		{
			engine.timing.timeScale = 0
		}else
		{
			engine.timing.timeScale = 1
		}
	}
  })
});

document.addEventListener("keydown", e => {
  if (e.key === "Shift") {
    engine.timing.timeScale = 0.2;
  }
});

document.addEventListener("keyup", e => {
  if (e.key === "Shift") {
    engine.timing.timeScale = 1;
  }
});