<?php
/**
 * Custom /license route to update plugin licenses.
 *
 * @author ConnektMedia <support@connekthq.com>
 * @since 6.0.0
 * @package InstantImages
 */

add_action(
	'rest_api_init',
	function () {
		$my_namespace = 'instant-images';
		$my_endpoint  = '/license';
		register_rest_route(
			$my_namespace,
			$my_endpoint,
			[
				'methods'             => 'POST',
				'callback'            => 'instant_images_license',
				'permission_callback' => function () {
					return InstantImages::instant_img_has_settings_access();
				},
			]
		);
	}
);

/**
 * Save plugin license details.
 *
 * @param WP_REST_Request $request API request.
 * @author ConnektMedia <support@connekthq.com>
 * @package InstantImages
 */
function instant_images_license( WP_REST_Request $request ) {
	if ( InstantImages::instant_img_has_settings_access() ) {

		// Get JSON Data.
		$data = json_decode( $request->get_body(), true ); // Get contents of request body.

		if ( $data ) {
			$type          = ! empty( $data['type'] ) ? sanitize_key( $data['type'] ) : 'activate'; // The type of license action.
			$license       = ! empty( $data['license'] ) ? sanitize_text_field( $data['license'] ) : ''; // The license key.
			$option_key    = ! empty( $data['key'] ) ? sanitize_key( $data['key'] ) : false;
			$option_status = ! empty( $data['status'] ) ? sanitize_key( $data['status'] ) : false;
			$item_id       = ! empty( $data['id'] ) ? absint( $data['id'] ) : 0; // The item ID in EDD.
			$type          = ! $license ? 'deactivate' : $type; // Set to deactivate if no license.

			// Exit if missing params.
			if ( ! $option_key || ! $option_status || ! $item_id ) {
				return false;
			}

			// Available options: license key option => license status option.
			$allowed_options = [
				'instant_images_extended_license_key' => 'instant_images_extended_license_status',
			];

			// Exit if the options being updated aren't an allowed key/status pair.
			if ( ! isset( $allowed_options[ $option_key ] ) || $allowed_options[ $option_key ] !== $option_status ) {
				return false;
			}

			// API Action.
			if ( $type === 'activate' || $type === 'check' ) {
				$action = 'activate_license';
			} else {
				$action = 'deactivate_license';
			}

			// Create the params for the request.
			$api_params = [
				'edd_action'  => $action,
				'license'     => $license,
				'item_id'     => $item_id, // the ID of our product in EDD.
				'url'         => home_url(),
				'environment' => function_exists( 'wp_get_environment_type' ) ? wp_get_environment_type() : 'production',
			];

			// Call Store API.
			$response = wp_safe_remote_post(
				INSTANT_IMAGES_STORE_URL,
				[
					'method'    => 'POST',
					'body'      => $api_params,
					'timeout'   => 30,
					'sslverify' => true,
				]
			);

			// Make sure the response came back okay.
			if ( is_wp_error( $response ) ) {
				wp_send_json( $response );
			}

			$license_data = json_decode( wp_remote_retrieve_body( $response ) ); // decode the license data.
			if ( ! is_object( $license_data ) ) {
				wp_send_json( false );
			}
			$license_status = isset( $license_data->error ) ? $license_data->error : ( isset( $license_data->license ) ? $license_data->license : '' );
			$license_status = sanitize_text_field( $license_status );

			// Update the options table.
			update_option( $option_key, $license );
			update_option( $option_status, $license_status );

			// Send a response.
			wp_send_json( true );
		}
	}
}
