import {type RefObject, useEffect} from "react";
import {type GeoJSONSource, Map} from "maplibre-gl";

const influencersPromise = fetch(`${import.meta.env.BASE_URL}/data/influencers.geojson`)
    .then((res) => res.json());

function handleHover(map: Map) {
    map.on('click', 'labels-influenciadores', (e) => {
        const url = e.features?.[0].properties?.wikipedia_url;
        if (url) window.open(url, '_blank', 'noopener,noreferrer');
    });

    map.on('mouseenter', 'labels-influenciadores', () => {
        map.getCanvas().style.cursor = 'pointer';
    });

    map.on('mouseleave', 'labels-influenciadores', () => {
        map.getCanvas().style.cursor = '';
    });
}

function useInfluencerLayers(mapRef: RefObject<Map | null>) {
    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;
        let cancelled = false;

        const addLayers = () => {
            if (map.getSource('influencers-source')) return;

            map.addSource('influencers-source', {
                type: 'geojson',
                data: `${import.meta.env.BASE_URL}/data/influencers.geojson`,
            });

            map.addLayer({
                id: 'labels-influenciadores',
                type: 'symbol',
                source: 'influencers-source',
                layout: {
                    'text-font': ['Noto Sans Regular'],
                    'text-field': ['get', 'nome'],
                    'text-size': 12,
                    'text-variable-anchor': [
                        'top',
                        'bottom',
                        'left',
                        'right',
                        'top-left',
                        'top-right',
                        'bottom-left',
                        'bottom-right'
                    ],
                    'text-radial-offset': 0.5,
                    'text-justify': 'auto',
                    'text-allow-overlap': false,
                },
                paint: {
                    'text-color': '#dd2d4a',
                    'text-halo-color': '#dd2d4a',
                    'text-halo-width': 0.1
                }
            });

            handleHover(map)

            influencersPromise.then((data) => {
                if (cancelled) return;
                map.getSource<GeoJSONSource>('influencers-source')?.setData(data);
            });
        };

        if (map.isStyleLoaded())
            addLayers();
        else
            map.once('style.load', addLayers);

        return () => {
            cancelled = true;
            map.off('style.load', addLayers);
        };
    }, [mapRef]);
}

export default useInfluencerLayers