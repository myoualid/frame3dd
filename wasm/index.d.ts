// This file was generated with the assistance of an AI coding tool.

/** What a run of Frame3DD gives. */
export interface Frame3ddRun {
	/** the exit status of Frame3DD: 0 when the analysis ran */
	status: number;
	/**
	 * The files that Frame3DD wrote, by name: `model.out` (the results),
	 * `model.ifNN` (the internal forces of load case NN), `model.plt` and the
	 * other files of the run.
	 */
	files: Record<string, string>;
	/** the lines that Frame3DD printed: its errors and warnings */
	messages: string[];
}

/**
 * Runs Frame3DD on the text of an input file, as
 * `frame3dd -i model.3dd -o model.out -q` does, in memory.
 *
 * @param input the text of a Frame3DD input file (.3dd)
 * @param options more options of the command line, as `[ '-s', '1' ]`
 */
export function runFrame3dd( input: string, options?: { args?: string[] } ): Promise<Frame3ddRun>;
