/**
 * A collection of assertion utilities for validating values and elements.
 */
const Asserts = {
	/**
	 * Ensures that a value is not null or undefined.
	 *
	 * @param value - The value to check
	 * @param message - Optional error message to throw if the value is null or undefined
	 * @returns The original value if it is not null or undefined
	 * @throws Error if the value is null or undefined
	 */
	requireNonNull: <T>(value: any, message: string = 'Value is required'): T => {
		if (value === null || value === undefined) {
			throw new Error(message);
		}
		return value;
	},

	/**
	 * Finds an element matching the given selector within the root node.
	 *
	 * @param selector - CSS selector to find the element
	 * @param root - Root node to search within (defaults to document)
	 * @returns The found element cast to the specified type
	 * @throws Error if no element is found matching the selector
	 */
	requireElement: <T extends Element>(selector: string, root: ParentNode = document): T => {
		const element = root.querySelector(selector);
		return Asserts.requireNonNull<T>(element, `Element with selector '${selector}' not found`);
	},
};

export { Asserts };
