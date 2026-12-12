// This file was generated with the assistance of an AI coding tool.
//
// Builds Frame3DD to WebAssembly: dist/frame3dd.mjs and dist/frame3dd.wasm.
// The sources: ../src (Frame3DD) and HPGnumlib/ (a git submodule) in the
// repository, or source/ in the npm package. `node build.mjs --source` copies
// them into source/, with their licences: the package carries the whole
// source that makes the WebAssembly.
//
// The build needs the Emscripten SDK: emcc on the PATH, or the folder of the
// SDK in EMSDK, else C:/emsdk on Windows or ~/emsdk elsewhere.
//
//     node build.mjs            # dist/
//     node build.mjs --source   # source/

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath( new URL( '.', import.meta.url ) );
const windows = process.platform === 'win32';
// the C files of the frame3dd program (the Makefile of Frame3DD)
const FRAME3DD = [ 'main.c', 'frame3dd.c', 'frame3dd_io.c', 'coordtrans.c' ];
const NUMLIB = [ 'HPGmatrix.c', 'HPGutil.c', 'NRutil.c', 'HPGeig.c' ];

const inRepository = existsSync( join( here, '..', 'src', 'frame3dd.c' ) );
const frame3dd = inRepository ? join( here, '..', 'src' ) : join( here, 'source', 'frame3dd' );
const numlib = inRepository ? join( here, 'HPGnumlib' ) : join( here, 'source', 'HPGnumlib' );
if ( ! existsSync( join( numlib, 'HPGmatrix.c' ) ) ) throw new Error( `No HPGnumlib in ${ numlib }: git submodule update --init` );

if ( process.argv.includes( '--source' ) ) {

	if ( ! inRepository ) throw new Error( 'The sources are already in source/' );
	rmSync( join( here, 'source' ), { recursive: true, force: true } );
	cpSync( frame3dd, join( here, 'source', 'frame3dd' ), { recursive: true } );
	cpSync( join( here, '..', 'LICENSE' ), join( here, 'source', 'frame3dd', 'LICENSE' ) );
	for ( const name of readdirSync( numlib ) ) if ( /\.(c|h)$|^LICENSE$|^README\.md$/.test( name ) ) cpSync( join( numlib, name ), join( here, 'source', 'HPGnumlib', name ) );
	console.log( 'source/frame3dd, source/HPGnumlib' );
	process.exit( 0 );

}

/** emcc: on the PATH (as in the workflow), else in the SDK folder. */
function emcc() {

	const name = windows ? 'emcc.bat' : 'emcc';
	if ( spawnSync( name, [ '--version' ], { shell: windows, stdio: 'ignore' } ).status === 0 ) return { command: name, env: process.env };
	const emsdk = process.env.EMSDK ?? ( windows ? 'C:/emsdk' : join( homedir(), 'emsdk' ) );
	const command = join( emsdk, 'upstream', 'emscripten', name );
	if ( ! existsSync( command ) ) throw new Error( `No emcc on the PATH or in ${ emsdk }: set EMSDK to the folder of the Emscripten SDK` );
	const python = existsSync( join( emsdk, 'python' ) ) ? readdirSync( join( emsdk, 'python' ) ).map( ( item ) => join( emsdk, 'python', item, windows ? 'python.exe' : 'bin/python3' ) ).find( existsSync ) : undefined;
	return { command, env: { ...process.env, EMSDK: emsdk, EM_CONFIG: process.env.EM_CONFIG ?? join( emsdk, '.emscripten' ), ...( python ? { EMSDK_PYTHON: python } : {} ) } };

}

const { command, env } = emcc();
mkdirSync( join( here, 'dist' ), { recursive: true } );
const args = [
	'-O2', `-I${ numlib }`, ...FRAME3DD.map( ( name ) => join( frame3dd, name ) ), ...NUMLIB.map( ( name ) => join( numlib, name ) ),
	'-o', join( here, 'dist', 'frame3dd.mjs' ),
	'-sMODULARIZE=1', '-sEXPORT_ES6=1', '-sEXPORT_NAME=createFrame3dd', '-sINVOKE_RUN=0', '-sEXIT_RUNTIME=1', '-sALLOW_MEMORY_GROWTH=1',
	'-sENVIRONMENT=web,worker,node', '-sEXPORTED_RUNTIME_METHODS=callMain,FS,ENV',
];
const run = spawnSync( command, args, { cwd: here, env, stdio: 'inherit', shell: windows } );
if ( run.status !== 0 ) process.exit( run.status ?? 1 );
console.log( 'dist/frame3dd.mjs, dist/frame3dd.wasm' );
