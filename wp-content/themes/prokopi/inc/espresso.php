<?php
/**
 * Espresso After Hours theme assets and enhancements for native Gutenberg blocks.
 *
 * @package Prokopi
 */

defined( 'ABSPATH' ) || exit;

function prokopi_espresso_active() {
	return '1' === get_option( 'prokopi_espresso_version' );
}

function prokopi_espresso_asset_version( $file ) {
	$path = get_theme_file_path( $file );
	return is_file( $path ) ? (string) filemtime( $path ) : wp_get_theme()->get( 'Version' );
}

function prokopi_espresso_assets() {
	wp_enqueue_style( 'prokopi-espresso', get_theme_file_uri( 'assets/espresso.css' ), array(), prokopi_espresso_asset_version( 'assets/espresso.css' ) );
	wp_enqueue_style( 'prokopi-wordpress', get_theme_file_uri( 'assets/wordpress.css' ), array( 'prokopi-espresso' ), prokopi_espresso_asset_version( 'assets/wordpress.css' ) );
	if ( is_page( 'reseller' ) ) {
		$file = 'assets/reseller.css';
		wp_enqueue_style( 'prokopi-reseller', get_theme_file_uri( $file ), array( 'prokopi-wordpress' ), prokopi_espresso_asset_version( $file ) );
	}

	$deferred = array( 'in_footer' => true, 'strategy' => 'defer' );
	$dependencies = array();
	if ( ! is_page_template( 'prokopi-guide' ) ) {
		wp_enqueue_script( 'prokopi-gsap', get_theme_file_uri( 'assets/vendor/gsap.min.js' ), array(), '3.15.1', $deferred );
		wp_enqueue_script( 'prokopi-scrolltrigger', get_theme_file_uri( 'assets/vendor/ScrollTrigger.min.js' ), array( 'prokopi-gsap' ), '3.15.1', $deferred );
		$dependencies = array( 'prokopi-gsap', 'prokopi-scrolltrigger' );
	}
	wp_enqueue_script( 'prokopi-motion', get_theme_file_uri( 'assets/motion.js' ), $dependencies, prokopi_espresso_asset_version( 'assets/motion.js' ), $deferred );
}

/**
 * Add site-only behavior at render time so Gutenberg's saved markup stays native.
 */
function prokopi_espresso_block_markup( $content, $block ) {
	$class_name = $block['attrs']['className'] ?? '';
	if ( ! prokopi_espresso_active() || ! is_string( $class_name ) || '' === $class_name ) {
		return $content;
	}

	$classes = preg_split( '/\s+/', $class_name, -1, PREG_SPLIT_NO_EMPTY );
	$name    = $block['blockName'] ?? '';

	if ( in_array( $name, array( 'core/list-item', 'core/paragraph' ), true ) && in_array( 'pk-badge-swipe-copy', $classes, true ) ) {
		return prokopi_espresso_badge_markup( $content );
	}
	if ( 'core/image' === $name && in_array( 'pk-flat-image', $classes, true ) ) {
		return prokopi_espresso_image_markup( $content, $block['attrs'], $classes );
	}
	if ( 'core/button' === $name && in_array( 'pk-cta', $classes, true ) ) {
		return prokopi_espresso_button_markup( $content, $classes );
	}
	if ( 'core/buttons' === $name && in_array( 'pk-single-cta', $classes, true ) && 1 === count( $block['innerBlocks'] ?? array() ) ) {
		if ( preg_match( '~^\s*<div\b[^>]*>\s*(<a\b[\s\S]*?</a>)\s*</div>\s*$~i', $content, $match ) ) {
			return $match[1];
		}
	}
	if ( 'core/paragraph' === $name ) {
		foreach ( array( 'pk-term' => 'dt', 'pk-value' => 'dd', 'pk-caption' => 'figcaption' ) as $class => $tag ) {
			if ( in_array( $class, $classes, true ) ) {
				return preg_replace( '~^(\s*)<p(\b[^>]*)>([\s\S]*)</p>(\s*)$~i', '$1<' . $tag . '$2>$3</' . $tag . '>$4', $content );
			}
		}
	}

	$decorative = array( 'pk-decorative', 'hero-grade', 'layer-bar', 'layer-deck', 'hero-wordmark', 'layer-beans', 'pk-icon-stars', 'pk-icon-flask', 'pk-icon-shield' );
	$depths     = array( 'layer-bar' => '0.20', 'hero-wordmark' => '0.31', 'layer-deck' => '0.53', 'layer-pack' => '0.42', 'layer-beans' => '0.90' );
	$pointers   = array( 'pk-pointer-deck' => '0.53', 'pk-pointer-pack' => '0.72', 'pk-pointer-beans' => '1' );
	$markers    = array( 'pk-home', 'pk-header', 'pk-floating-actions', 'hero-scene', 'pk-swipe-track', 'gallery', 'pk-footer-nav-column' );
	if ( ! array_intersect( $classes, array_merge( $decorative, array_keys( $depths ), array_keys( $pointers ), $markers ) ) ) {
		return $content;
	}

	$markup = new WP_HTML_Tag_Processor( $content );
	if ( ! $markup->next_tag() ) {
		return $content;
	}
	if ( array_intersect( $classes, $decorative ) ) {
		$markup->set_attribute( 'aria-hidden', 'true' );
	}
	if ( in_array( 'pk-home', $classes, true ) ) {
		$markup->set_attribute( 'data-home-motion', '' );
	}
	if ( in_array( 'pk-header', $classes, true ) ) {
		if ( ! $markup->get_attribute( 'id' ) ) {
			$markup->set_attribute( 'id', 'atas' );
		}
		$markup->set_attribute( 'tabindex', '-1' );
	}
	if ( in_array( 'pk-floating-actions', $classes, true ) ) {
		$markup->set_attribute( 'role', 'group' );
		$markup->set_attribute( 'aria-label', __( 'Tindakan cepat', 'prokopi' ) );
	}
	if ( in_array( 'hero-scene', $classes, true ) ) {
		// Absolute-positioned hero layers are part of the first viewport.
		while ( $markup->next_tag( 'IMG' ) ) {
			$markup->set_attribute( 'loading', 'eager' );
			$alt = $markup->get_attribute( 'alt' );
			if ( is_string( $alt ) && '' !== $alt ) {
				$markup->set_attribute( 'fetchpriority', 'high' );
				$markup->set_attribute( 'sizes', '(max-width: 720px) 40vw, 29vh' );
			}
		}
		return $markup->get_updated_html();
	}
	foreach ( array_intersect_key( $depths, array_flip( $classes ) ) as $depth ) {
		$markup->set_attribute( 'data-depth', $depth );
	}
	foreach ( array_intersect_key( $pointers, array_flip( $classes ) ) as $pointer ) {
		$markup->set_attribute( 'data-pointer', $pointer );
	}
	if ( in_array( 'pk-footer-nav-column', $classes, true ) ) {
		$heading = new WP_HTML_Tag_Processor( $content );
		if ( $heading->next_tag( 'H2' ) && $heading->next_token() && '#text' === $heading->get_token_name() ) {
			$label = trim( $heading->get_modifiable_text() );
			if ( '' !== $label ) {
				$markup->set_attribute( 'aria-label', $label );
			}
		}
	}
	if ( in_array( 'pk-swipe-track', $classes, true ) || in_array( 'gallery', $classes, true ) ) {
		$is_bento = in_array( 'bento-grid', $classes, true );
		$is_video = in_array( 'gallery', $classes, true );
		$id       = $markup->get_attribute( 'id' ) ?: wp_unique_id( 'prokopi-gallery-' );
		$labels   = $is_bento
			? array( __( 'Kartu panduan perawatan', 'prokopi' ), __( 'Kartu sebelumnya', 'prokopi' ), __( 'Kartu berikutnya', 'prokopi' ), 'bento-controls' )
			: ( $is_video
				? array( __( 'Video demonstrasi Pro Kopi', 'prokopi' ), __( 'Video sebelumnya', 'prokopi' ), __( 'Video berikutnya', 'prokopi' ), 'pk-video-controls' )
				: array( __( 'Dukungan reseller', 'prokopi' ), __( 'Manfaat sebelumnya', 'prokopi' ), __( 'Manfaat berikutnya', 'prokopi' ), 'pk-benefit-controls' ) );

		$markup->set_attribute( 'id', $id );
		$markup->set_attribute( 'aria-label', $labels[0] );
		$markup->set_attribute( 'role', $is_bento ? 'group' : 'list' );
		if ( ! $is_video ) {
			$markup->set_attribute( 'data-swipe-gallery', '' );
		}
		return prokopi_espresso_gallery_controls( $id, $labels ) . $markup->get_updated_html();
	}

	return $markup->get_updated_html();
}
add_filter( 'render_block', 'prokopi_espresso_block_markup', 10, 2 );

/**
 * Badge blocks store a normal text line followed by the editable italic detail.
 */
function prokopi_espresso_badge_markup( $content ) {
	if ( ! preg_match( '~^(\s*<(?:p|li)\b[^>]*>)(.*?)<br\s*/?>\s*<em\b[^>]*>(.*?)</em>\s*(</(?:p|li)>\s*)$~is', $content, $parts ) ) {
		return $content;
	}
	if ( preg_match( '~<(?:a|button)\b~i', $parts[2] . $parts[3] ) ) {
		return $content;
	}

	$label  = trim( html_entity_decode( wp_strip_all_tags( $parts[2] ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) );
	$detail = trim( html_entity_decode( wp_strip_all_tags( $parts[3] ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) );
	if ( '' === $label || '' === $detail ) {
		return $content;
	}

	$wrapper = new WP_HTML_Tag_Processor( $parts[1] );
	if ( ! $wrapper->next_tag() ) {
		return $content;
	}
	$wrapper->add_class( 'pk-badge-ready' );
	return $wrapper->get_updated_html() . sprintf(
		'<button class="pk-badge-toggle" type="button" aria-pressed="false" aria-label="%1$s" aria-description="%2$s"><span class="pk-badge-track" aria-hidden="true"><span class="pk-badge-label">%3$s</span><span class="pk-badge-detail">%4$s</span></span></button>',
		esc_attr( $label ),
		esc_attr( $detail ),
		esc_html( $label ),
		esc_html( $detail )
	) . $parts[4];
}

function prokopi_espresso_gallery_controls( $id, $labels ) {
	return sprintf(
		'<div class="gallery-controls %1$s" role="group" aria-label="%2$s" hidden><button type="button" data-gallery-step="-1" aria-controls="%3$s" aria-label="%4$s"><span class="arrow arrow-back" aria-hidden="true"></span></button><button type="button" data-gallery-step="1" aria-controls="%3$s" aria-label="%5$s"><span class="arrow" aria-hidden="true"></span></button></div>',
		esc_attr( $labels[3] ),
		esc_attr( sprintf( __( 'Navigasi %s', 'prokopi' ), $labels[0] ) ),
		esc_attr( $id ),
		esc_attr( $labels[1] ),
		esc_attr( $labels[2] )
	);
}

function prokopi_espresso_image_markup( $content, $attributes, $classes ) {
	// A caption stays in the native figure when an editor adds one.
	if ( ! preg_match( '~^\s*<figure\b[^>]*>\s*((?:<a\b[^>]*>\s*)?<img\b[^>]*>(?:\s*</a>)?)\s*</figure>\s*$~is', $content, $match ) ) {
		return $content;
	}

	$markup = new WP_HTML_Tag_Processor( $match[1] );
	if ( in_array( 'pk-video-poster', $classes, true ) && $markup->next_tag( 'A' ) ) {
		$markup->add_class( 'video-poster' );
		$label = $attributes['metadata']['name'] ?? __( 'Putar video Pro Kopi', 'prokopi' );
		$markup->set_attribute( 'aria-label', is_string( $label ) ? $label : __( 'Putar video Pro Kopi', 'prokopi' ) );
	} elseif ( in_array( 'pk-brand-image', $classes, true ) && $markup->next_tag( 'A' ) ) {
		$markup->add_class( 'brand' );
		$markup->add_class( 'footer-logo' );
	}
	if ( $markup->next_tag( 'IMG' ) ) {
		foreach ( array_diff( $classes, array( 'pk-flat-image', 'pk-video-poster', 'pk-brand-image' ) ) as $class ) {
			$markup->add_class( $class );
		}
	}
	$image = $markup->get_updated_html();
	return in_array( 'pk-video-poster', $classes, true )
		? preg_replace( '~</a>\s*$~i', '<span class="video-play" aria-hidden="true"></span></a>', $image )
		: $image;
}

function prokopi_espresso_button_markup( $content, $classes ) {
	if ( ! preg_match( '~^\s*<div\b[^>]*>\s*(<a\b[\s\S]*?</a>)\s*</div>\s*$~i', $content, $match ) ) {
		return $content;
	}
	$markup = new WP_HTML_Tag_Processor( $match[1] );
	if ( ! $markup->next_tag( 'A' ) ) {
		return $content;
	}
	$markup->remove_class( 'wp-block-button__link' );
	$markup->remove_class( 'wp-element-button' );
	foreach ( array_diff( $classes, array( 'pk-cta', 'pk-with-arrow', 'pk-arrow-hero', 'pk-arrow-outline', 'pk-arrow-footer' ) ) as $class ) {
		$markup->add_class( $class );
	}

	$button = $markup->get_updated_html();
	if ( ! in_array( 'pk-with-arrow', $classes, true ) ) {
		return $button;
	}
	$arrow    = '<span class="arrow" aria-hidden="true"></span>';
	$wrappers = array( 'pk-arrow-hero' => 'hero-cta-icon', 'pk-arrow-outline' => 'pill-cta-circle', 'pk-arrow-footer' => 'footer-pill-btn' );
	foreach ( array_intersect_key( $wrappers, array_flip( $classes ) ) as $wrapper ) {
		$arrow = '<span class="' . esc_attr( $wrapper ) . '" aria-hidden="true">' . $arrow . '</span>';
	}
	return preg_replace( '~</a>\s*$~i', ' ' . $arrow . '</a>', $button );
}
