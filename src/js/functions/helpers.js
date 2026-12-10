import CryptoJS from 'crypto-js';

/**
 * Get the MD5 hash value of a URL.
 *
 * @param {string} url The API URL to hash.
 * @return {string} The MD5 hash.
 */
export function md5Hash(url) {
	return CryptoJS.MD5(url).toString();
}

/**
 * Check if an object is empty.
 *
 * @param {Object} obj The object to test against.
 * @return {boolean}   Is this an object.
 */
export function isObjectEmpty(obj) {
	if (obj === null || obj === undefined) {
		return true;
	}
	return Object.keys(obj).length === 0;
}

/**
 * Check the `x-ratelimit-remaining` headers to confirm the API is available.
 *
 * @param {Object} headers The request headers object.
 */
export function checkRateLimit(headers) {
	if (!headers) {
		return;
	}
	const limit = headers.get('X-RateLimit-Limit') || -1;
	const remaining = headers.get('X-RateLimit-Remaining') || -1;
	if (limit > -1 && parseInt(remaining) < 2) {
		alert(instant_img_localize.api_ratelimit_msg); // eslint-disable-line
	}
}

/**
 * Capitalize the first letter of a string.
 *
 * @param {string} str The string to format.
 * @return {string}    The formatted string.
 */
export function capitalizeFirstLetter(str) {
	return str.charAt(0).toUpperCase() + str.slice(1);
}

let tooltipInterval = '';

/**
 * Show the tooltip.
 *
 * @param {Event} e The target tooltip element.
 * @since 4.3.0
 */
export function showTooltip(e) {
	const target = e.currentTarget;
	const rect = target.getBoundingClientRect();
	let left = Math.round(rect.left);
	const top = Math.round(rect.top);

	const container = target.closest('#photo-listing');
	const tooltip = container.querySelector('#tooltip');
	tooltip.classList.remove('over');

	if (target.classList.contains('tooltip--above')) {
		tooltip.classList.add('above');
	} else {
		tooltip.classList.remove('above');
	}

	// Delay Tooltip Reveal.
	tooltipInterval = setInterval(function () {
		clearInterval(tooltipInterval);
		tooltip.textContent = target.dataset.title; // Tooltip content.

		// Position Tooltip.
		left = left - tooltip.offsetWidth + target.offsetWidth + 5;
		tooltip.style.left = `${left}px`;
		tooltip.style.top = `${top}px`;

		setTimeout(function () {
			tooltip.classList.add('over');
		}, 25);
	}, 750);
}

/**
 * Hide the tooltip.
 *
 * @param {Event} e The target tooltip element.
 * @since 4.3.0
 */
export function hideTooltip(e) {
	clearInterval(tooltipInterval);
	const container = e.currentTarget.closest('#photo-listing');
	const tooltip = container.querySelector('#tooltip');
	tooltip.classList.remove('over');
}

/**
 * Open the URL in new window.
 *
 * @param {string} url The destination URL.
 */
export function gotoURL(url) {
	if (url && window) {
		window.open(url, '_blank');
	}
}

/**
 * Generate an SEO friendly filename from the image alt text or title.
 *
 * @param {Object} image       The image data.
 * @param {string} image.id    The image ID, used as the fallback filename.
 * @param {string} image.alt   The image alt text.
 * @param {string} image.title The image title.
 * @param {number} maxLength   The max length of the filename.
 * @return {string}            The filename (without extension).
 */
export function generateSeoFilename({ id, alt, title }, maxLength = 60) {
	const text = alt || title || '';
	let slug = text
		.toString()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '') // Remove diacritics.
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric characters with hyphens.
		.replace(/^-+|-+$/g, ''); // Trim leading/trailing hyphens.

	// Truncate at a word boundary.
	if (slug.length > maxLength) {
		slug = slug.substring(0, maxLength);
		const lastHyphen = slug.lastIndexOf('-');
		if (lastHyphen > 0) {
			slug = slug.substring(0, lastHyphen);
		}
	}

	return slug || id;
}
