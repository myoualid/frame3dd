// This file was generated with the assistance of an AI coding tool.
//
// The WebAssembly build against the output of Frame3DD for its example B (a
// 3D frame, examples/exB_out.CSV): the node displacements and the reactions
// of each load case.
//
//     npm test

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runFrame3dd } from '../index.js';

/** For each load case, the rows of a part of an output file by node: from its heading to the end of the table. */
function tables( text, heading ) {

	const out = [];
	for ( const part of text.split( heading ).slice( 1 ) ) {

		const rows = new Map();
		for ( const line of part.split( '\n' ).slice( 2 ) ) {

			const values = line.split( /[\s,]+/ ).filter( Boolean ).map( Number );
			if ( ! values.length || values.some( Number.isNaN ) ) break;
			rows.set( values[ 0 ], values.slice( 1 ) );

		}

		out.push( rows );

	}

	return out;

}

test( 'gives the results of example B', async () => {

	const examples = new URL( '../../examples/', import.meta.url );
	const { status, files } = await runFrame3dd( await readFile( new URL( 'exB.3dd', examples ), 'utf8' ) );
	assert.equal( status, 0 );
	const published = await readFile( new URL( 'exB_out.CSV', examples ), 'utf8' );
	for ( const heading of [ 'N O D E   D I S P L A C E M E N T S', 'R E A C T I O N S' ] ) {

		const ours = tables( files[ 'model.out' ], heading ), theirs = tables( published, heading );
		assert.equal( ours.length, 3, heading );
		assert.equal( theirs.length, 3, heading );
		ours.forEach( ( rows, c ) => {

			assert.ok( rows.size > 0, heading );
			for ( const [ node, values ] of rows ) values.forEach( ( value, i ) => {

				const expected = theirs[ c ].get( node )[ i ];
				// the output file prints 3 decimals, the CSV file 6 digits
				assert.ok( Math.abs( value - expected ) <= 1e-3 + 1e-5 * Math.abs( expected ), `${ heading }, case ${ c + 1 }, node ${ node }: ${ value } ${ expected }` );

			} );

		} );

	}

	assert.ok( files[ 'model.if01' ].includes( 'F R A M E   E L E M E N T   I N T E R N A L   F O R C E S' ) );

} );

test( 'gives a status for an input that it cannot read', async () => {

	const { status } = await runFrame3dd( 'no model\n' );
	assert.notEqual( status, 0 );

} );
