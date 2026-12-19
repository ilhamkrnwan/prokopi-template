<?php
/**
 * Pro Kopi ads homepage assets and frontend enhancements for editable blocks.
 *
 * @package Prokopi
 */

defined( 'ABSPATH' ) || exit;

add_action( 'wp_enqueue_scripts', 'prokopi_ads_styles', 11 );
function prokopi_ads_styles() {
	$is_guide = is_page_template( 'prokopi-guide' );
	if ( ! prokopi_espresso_active() || ( ! is_front_page() && ! $is_guide ) ) {
		return;
	}
	$file = 'assets/navigation.css';
	wp_enqueue_style( 'prokopi-navigation', get_theme_file_uri( $file ), array( 'prokopi-wordpress' ), prokopi_espresso_asset_version( $file ) );
	$layout = $is_guide ? 'guide' : 'ads';
	$file   = "assets/$layout.css";
	wp_enqueue_style( "prokopi-$layout", get_theme_file_uri( $file ), array( 'prokopi-navigation' ), prokopi_espresso_asset_version( $file ) );
	if ( $is_guide ) {
		$file = 'assets/guide.js';
		wp_enqueue_script( 'prokopi-guide', get_theme_file_uri( $file ), array(), prokopi_espresso_asset_version( $file ), array( 'strategy' => 'defer', 'in_footer' => true ) );
	}
}

add_filter( 'document_title_parts', 'prokopi_ads_title' );
function prokopi_ads_title( $parts ) {
	if ( is_front_page() && prokopi_espresso_active() ) {
		$parts['title']   = 'Pro Kopi';
		$parts['tagline'] = __( 'Bubuk Pembersih Mesin Espresso (450 g & 900 g)', 'prokopi' );
	}
	return $parts;
}

add_action( 'wp_head', 'prokopi_ads_description' );
function prokopi_ads_description() {
	if ( is_front_page() && prokopi_espresso_active() ) {
		echo '<meta name="description" content="' . esc_attr__( 'Pro Kopi bubuk pembersih mesin espresso Food-Grade Indonesia untuk cafe dan rumahan. Cek kecocokan mesin dan pesan kemasan 450 g atau 900 g via WhatsApp.', 'prokopi' ) . '">' . "\n";
	}
}

add_filter( 'render_block', 'prokopi_ads_block_markup', 15, 2 );
function prokopi_ads_block_markup( $content, $block ) {
	$class_name = $block['attrs']['className'] ?? '';
	if ( ! is_string( $class_name ) || ! prokopi_espresso_active() ) {
		return $content;
	}

	$classes = preg_split( '/\s+/', $class_name, -1, PREG_SPLIT_NO_EMPTY );
	$name    = $block['blockName'] ?? '';
	if ( 'core/image' === $name && in_array( 'pk-ads-hero-photo', $classes, true ) ) {
		return prokopi_ads_hero_picture( $content, (int) ( $block['attrs']['id'] ?? 0 ) );
	}
	if ( ! in_array( $name, array( 'core/button', 'core/navigation-link', 'core/paragraph' ), true ) ) {
		return $content;
	}

	$intent  = '';
	$section = '';
	foreach ( $classes as $class ) {
		if ( preg_match( '/^pk-wa-at-([a-z-]+)$/D', $class, $match ) ) {
			$section = $match[1];
		} elseif ( preg_match( '/^pk-wa-(consult|order-450|order-900)$/D', $class, $match ) ) {
			$intent = $match[1];
		}
	}
	if ( '' === $section || '' === $intent ) {
		return $content;
	}

	$markup = new WP_HTML_Tag_Processor( $content );
	if ( ! $markup->next_tag( 'A' ) || 'wa.me' !== wp_parse_url( (string) $markup->get_attribute( 'href' ), PHP_URL_HOST ) ) {
		return $content;
	}
	$markup->set_attribute( 'data-wa-intent', $intent );
	$markup->set_attribute( 'data-wa-section', $section );

	$content = $markup->get_updated_html();
	if ( in_array( $name, array( 'core/button', 'core/navigation-link' ), true ) ) {
		$icon = '<svg class="prokopi-wa-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.84L2 22l5.3-1.39A9.9 9.9 0 1 0 12.04 2Zm5.78 14.08c-.24.68-1.4 1.3-1.94 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.26-4.2-4.95-4.28-5.07-.1-.12-1.18-1.57-1.18-3s.75-2.12 1.02-2.41c.27-.3.59-.37.78-.37h.56c.18 0 .42-.07.66.5.24.59.82 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.32-.29.5-.15.17-.31.38-.44.51-.16.15-.31.3-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.64-.07.17-.19.73-.85.93-1.15.2-.3.4-.25.66-.15.27.1 1.7.8 1.99.95.3.15.49.22.56.34.07.12.07.7-.17 1.38Z"/></svg>';
		$content = preg_replace( '~<a\b[^>]*>~i', '$0' . $icon, $content, 1 );
	}

	return $content;
}

/** Preserve the editable Image block and add the mobile crop for the original photo. */
function prokopi_ads_hero_picture( $content, $attachment_id ) {
	if ( ! preg_match( '~^\s*<img\b[^>]*>\s*$~i', $content ) ) {
		return $content;
	}

	$image = new WP_HTML_Tag_Processor( $content );
	$image->next_tag( 'IMG' );
	$image->remove_class( 'hero-photo' );
	$image->set_attribute( 'loading', 'eager' );
	$image->set_attribute( 'fetchpriority', 'high' );
	$image->set_attribute( 'sizes', '100vw' );

	$source = '';
	$file   = get_attached_file( $attachment_id );
	if ( is_string( $file ) && preg_match( '/^espresso-bar-1672(?:-\d+)?\.webp$/D', wp_basename( $file ) ) ) {
		$assets = get_theme_file_uri( 'assets/hero/' );
		$image->set_attribute( 'srcset', $assets . 'espresso-bar-1008.webp 1008w, ' . $image->get_attribute( 'src' ) . ' 1672w' );
		$source = '<source media="(max-width: 820px), (max-width: 1120px) and (max-aspect-ratio: 6/5)" sizes="100vw" srcset="' .
			esc_attr( $assets . 'espresso-residue-640.webp 640w, ' . $assets . 'espresso-residue-1120.webp 1120w' ) . '">';
	}

	return '<picture class="hero-photo">' . $source . $image->get_updated_html() . '</picture>';
}
