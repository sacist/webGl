import { mat4,glMatrix } from "gl-matrix"

const canvas: HTMLCanvasElement | null = document.querySelector('#webgl')
const gl = canvas!.getContext('webgl')
if (!gl) {
    alert('webgl not supported')
    throw new Error()
}
gl.clearColor(0.6, 1, 0.8, 1)
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
gl.enable(gl.DEPTH_TEST) // ВКЛЮЧАЕТ ГЛУБИНУ
gl.enable(gl.CULL_FACE) // ДИНАМИЧЕСКАЯ ОБРЕЗКА ЧАСТИЦ
gl.frontFace(gl.CCW) // ГДЕ НАХОДИТСЯ ПЕРЕДНЯЯ СТОРОНА
gl.cullFace(gl.BACK) // КАКИЕ ЧАСТИЦЫ РЕЖЕМ
const drawTriangle = (gl: WebGLRenderingContext) => {
    const vertexShaderText = `
    precision mediump float;
    
    attribute vec3 vertPosition;
    attribute vec3 vertColor;
    varying vec3 fragColor;
    uniform mat4 mWorld;
    uniform mat4 mView;
    uniform mat4 mProj;

    void main(){
        fragColor=vertColor;
        gl_Position=mProj * mView * mWorld * vec4(vertPosition,1.0);
    }
    `

    const fragmentShaderText = `
    precision mediump float;
    
    varying vec3 fragColor;
    
    void main(){
        gl_FragColor=vec4(fragColor,1.0);
    }
    `

    //
    // СОЗДАНИЕ ШЕЙДЕРОВ
    //
    const vertexShader = gl.createShader(gl.VERTEX_SHADER)!
    const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER)!

    gl.shaderSource(vertexShader, vertexShaderText)
    gl.shaderSource(fragmentShader, fragmentShaderText)

    gl.compileShader(vertexShader)
    if (!gl.getShaderParameter(vertexShader, gl.COMPILE_STATUS)) {
        console.log(gl.getShaderInfoLog(vertexShader))
    }
    gl.compileShader(fragmentShader)
    if (!gl.getShaderParameter(fragmentShader, gl.COMPILE_STATUS)) {
        console.log(gl.getShaderInfoLog(fragmentShader))
    }

    const program = gl.createProgram()
    gl.attachShader(program, vertexShader)
    gl.attachShader(program, fragmentShader)
    gl.linkProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.log(gl.getProgramInfoLog(program))
    }

    gl.validateProgram(program)
    if (!gl.getProgramParameter(program, gl.VALIDATE_STATUS)) {
        console.log(gl.getProgramInfoLog(program))
    }

    const boxVertices = 
	[ // X, Y, Z           R, G, B
		// Top
		-1.0, 1.0, -1.0,   0.5, 0.5, 0.5,
		-1.0, 1.0, 1.0,    0.5, 0.5, 0.5,
		1.0, 1.0, 1.0,     0.5, 0.5, 0.5,
		1.0, 1.0, -1.0,    0.5, 0.5, 0.5,

		// Left
		-1.0, 1.0, 1.0,    0.75, 0.25, 0.5,
		-1.0, -1.0, 1.0,   0.75, 0.25, 0.5,
		-1.0, -1.0, -1.0,  0.75, 0.25, 0.5,
		-1.0, 1.0, -1.0,   0.75, 0.25, 0.5,

		// Right
		1.0, 1.0, 1.0,    0.25, 0.25, 0.75,
		1.0, -1.0, 1.0,   0.25, 0.25, 0.75,
		1.0, -1.0, -1.0,  0.25, 0.25, 0.75,
		1.0, 1.0, -1.0,   0.25, 0.25, 0.75,

		// Front
		1.0, 1.0, 1.0,    1.0, 0.0, 0.15,
		1.0, -1.0, 1.0,    1.0, 0.0, 0.15,
		-1.0, -1.0, 1.0,    1.0, 0.0, 0.15,
		-1.0, 1.0, 1.0,    1.0, 0.0, 0.15,

		// Back
		1.0, 1.0, -1.0,    0.0, 1.0, 0.15,
		1.0, -1.0, -1.0,    0.0, 1.0, 0.15,
		-1.0, -1.0, -1.0,    0.0, 1.0, 0.15,
		-1.0, 1.0, -1.0,    0.0, 1.0, 0.15,

		// Bottom
		-1.0, -1.0, -1.0,   0.5, 0.5, 1.0,
		-1.0, -1.0, 1.0,    0.5, 0.5, 1.0,
		1.0, -1.0, 1.0,     0.5, 0.5, 1.0,
		1.0, -1.0, -1.0,    0.5, 0.5, 1.0,
	];

	const boxIndices =
	[
		// Top
		0, 1, 2,
		0, 2, 3,

		// Left
		5, 4, 6,
		6, 4, 7,

		// Right
		8, 9, 10,
		8, 10, 11,

		// Front
		13, 12, 14,
		15, 14, 12,

		// Back
		16, 17, 18,
		16, 18, 19,

		// Bottom
		21, 20, 22,
		22, 20, 23
	];

    const boxVertBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, boxVertBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(boxVertices), gl.STATIC_DRAW)

    const boxIndexBuffer=gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,boxIndexBuffer)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(boxIndices),gl.STATIC_DRAW)

    const positionAttribLocation = gl.getAttribLocation(program, 'vertPosition')
    const colorAttribLocation = gl.getAttribLocation(program, 'vertColor')
    gl.vertexAttribPointer(
        positionAttribLocation,
        3,
        gl.FLOAT,
        false,
        6 * Float32Array.BYTES_PER_ELEMENT,
        0
    )
    gl.vertexAttribPointer(
        colorAttribLocation,
        3,
        gl.FLOAT,
        false,
        6 * Float32Array.BYTES_PER_ELEMENT,
        3 * Float32Array.BYTES_PER_ELEMENT
    )
    gl.enableVertexAttribArray(positionAttribLocation)
    gl.enableVertexAttribArray(colorAttribLocation)

    gl.useProgram(program)
    
    const mWorldUniLocation = gl.getUniformLocation(program, 'mWorld')
    const mViewUniLocation = gl.getUniformLocation(program, 'mView')
    const mProjUniLocation = gl.getUniformLocation(program, 'mProj')

    const mWorld = new Float32Array(16)
    const mView = new Float32Array(16)
    const mProj = new Float32Array(16)
    mat4.lookAt(mView,[0,0,-4],[0,0,0],[0,1,0])
    mat4.perspective(mProj,glMatrix.toRadian(50),canvas!.width/canvas!.height,0.1,1000)

    gl.uniformMatrix4fv(mViewUniLocation, false, mView)
    gl.uniformMatrix4fv(mProjUniLocation, false, mProj)
    //
    // main render loop
    //
    const mIdent = new Float32Array(16)
    mat4.identity(mIdent)
    let angle=0
    const xRotate=new Float32Array(16)
    const yRotate=new Float32Array(16)
    const renderLoop=()=>{
        angle=performance.now()/1000/6*2*Math.PI
        mat4.rotate(xRotate,mIdent,angle/5,[1,0,0]) // Первая ось вращения x
        mat4.rotate(yRotate,mIdent,angle,[0,1,0]) // Вторая ось вращения y
        mat4.mul(mWorld,xRotate,yRotate) // Умножаем оси и записываем их в world matrix
        gl.uniformMatrix4fv(mWorldUniLocation, false, mWorld)
        gl.clearColor(0.6, 1, 0.8, 1)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        gl.drawElements(gl.TRIANGLES,boxIndices.length,gl.UNSIGNED_SHORT,0)
        requestAnimationFrame(renderLoop)
    }
    requestAnimationFrame(renderLoop)
}
drawTriangle(gl)
drawTriangle(gl)