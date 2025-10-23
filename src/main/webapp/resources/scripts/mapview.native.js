import React, { useRef, useEffect, useState } from 'react';
import {
    View,
    SafeAreaView,
    Text,
    Image,
    Alert,
    StyleSheet,
    Dimensions,
} from 'react-native';
import MapView, { Marker, Circle, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';

const regionFrom = (lat, lon, distanceInMeters) => {
    const oneDegreeOfLatitudeInMeters = 111320; // Approximate
    const latitudeDelta = distanceInMeters / oneDegreeOfLatitudeInMeters;
    const longitudeDelta =
        distanceInMeters / (111320 * Math.cos(lat * (Math.PI / 180)));

    return {
        latitude: lat,
        longitude: lon,
        latitudeDelta,
        longitudeDelta,
    };
};

const ShowDeviceLocations = ({
    devicelist,
    handleMapsError,
    iconSuccess,
    iconFailure,
    mapStyles,
    deviceName,
    handleMarkerPressEvent,
    showDeviceDistance,
    showUserLocation,
    showDeviceDetails,
    userImage,
}) => {
    const { width, height } = Dimensions.get('window');
    const mapRef = useRef(null);
    const [userLocation, setUserLocation] = useState(null);
    useEffect(() => {
        showUserLocation && getUserLocation();
    }, []);

    useEffect(() => {
        if (devicelist && devicelist.length > 0) {
            fitToMarkers();
        }
    }, [devicelist, userLocation]);

    const getUserLocation = async () => {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            const errorMessage = 'Oops! permission not granted';
            Alert.alert('Failed', errorMessage, [
                { text: 'Okay', onPress: () => handleMapsError(errorMessage) },
            ]);
            return;
        }

        let location = await Location.getCurrentPositionAsync({});
        setUserLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            isUser: Math.random(),
            // latitude: 37.78825,
            // longitude: -122.4324,
            // isUser: Math.random(),
        });
    };

    const fitToMarkers = () => {
        // userLocation = {
        //     latitude: 37.78825,
        //     longitude: -122.4324,
        //     isUser: Math.random(),
        // }
        if (userLocation && mapRef.current && devicelist.length > 0) {
            const allCoordinates = [
                userLocation,
                ...devicelist.map(item => ({
                    latitude: parseFloat(item.location.area.center.latitude),
                    longitude: parseFloat(item.location.area.center.longitude),
                })),
            ];

            mapRef.current.fitToCoordinates(allCoordinates, {
                edgePadding: { top: 50, bottom: 50, left: 50, right: 50 },
                animated: true,
            });
        }
        //     if (userLocation && devicelist) {
        //     const region = regionFrom(userLocation.latitude, userLocation.longitude, 100000); // 100km radius
        //     mapRef.current?.animateToRegion(region, 1000);
        //   }
    };

    const getDistance = (lat1, lon1, lat2, lon2) => {
        const toRad = value => (value * Math.PI) / 180;
        const R = 6371;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) *
            Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return (R * c).toFixed(1);
    };

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <View style={{ flex: 1 }}>
                <MapView
                    ref={mapRef}
                    customMapStyle={mapStyles}
                    provider={PROVIDER_DEFAULT}
                    style={{ width, height }}
                    initialRegion={{
                        latitude: userLocation?.latitude || 30.270914,
                        longitude: userLocation?.longitude || -97.744916,
                        latitudeDelta: 0.05,
                        longitudeDelta: 0.05,
                    }}
                    //   showsUserLocation={true}
                    showsMyLocationButton={true}
                    followsUserLocation={true}
                    zoomEnabled={true}
                    enableZoomControl={true}
                    zoomTapEnabled={true}
                    loadingEnabled>
                    {userLocation && (
                        <Circle
                            center={userLocation}
                            radius={500}
                            strokeColor="rgba(34, 197, 94, 0.5)"
                            fillColor="rgba(34, 197, 94, 0.2)"
                        />
                    )}
                    {devicelist &&
                        devicelist.map((item, index) => {
                            const deviceLocation = {
                                latitude: parseFloat(item.location.area.center.latitude),
                                longitude: parseFloat(item.location.area.center.longitude),
                            };

                            const distance = userLocation
                                ? getDistance(
                                    userLocation.latitude,
                                    userLocation.longitude,
                                    deviceLocation.latitude,
                                    deviceLocation.longitude
                                )
                                : '0';

                            return (
                                <React.Fragment key={index}>
                                    {userLocation && (
                                        <Marker coordinate={userLocation}>
                                            <View style={styles.markerContainer}>
                                                <Image
                                                    source={{
                                                        uri: userImage,
                                                    }}
                                                    style={styles.userImage}
                                                />
                                            </View>
                                        </Marker>
                                    )}
                                    <Marker
                                        coordinate={deviceLocation}
                                        onPress={() => handleMarkerPressEvent(item, distance)}
                                        onSelect={() => handleMarkerPressEvent(item, distance)}>
                                        {showDeviceDistance && (
                                            <View style={{ alignItems: 'center' }}>
                                                <Image
                                                    style={styles.icon}
                                                    source={
                                                        item.connectivityStatus === 'CONNECTED_DATA'
                                                            ? require('../images/imagelists/My_location_green.png')
                                                            : require('../images/imagelists/My_location.png')
                                                    }></Image>
                                            </View>
                                        )}
                                    </Marker>
                                </React.Fragment>
                            );
                        })}
                </MapView>
                {showDeviceDetails && (
                    <View style={styles.header}>
                        <Text style={styles.title}>
                            {deviceName && `${deviceName} - ${devicelist.length} Units`}
                        </Text>
                        <Text style={styles.subtitle}>
                            Click on any marker to view device details
                        </Text>
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
};
const updateMarkers = ({ devicelist,
    handleMapsError,
    handleMarkerPressEvent }) => {
    {
        devicelist &&
            devicelist.map((item, index) => {
                const markerLocation = {
                    latitude: parseFloat(item.location.area.center.latitude),
                    longitude: parseFloat(item.location.area.center.longitude),
                };

                return (
                    <React.Fragment key={index}>
                        <Marker coordinate={markerLocation}
                            onPress={() => handleMarkerPressEvent(item, distance)}
                            onSelect={() => handleMarkerPressEvent(item, distance)}>
                            <View style={{ alignItems: 'center' }}>
                                <Image
                                    style={styles.icon}
                                    source={
                                        item.connectivityStatus === 'CONNECTED_DATA'
                                            ? require('../images/imagelists/My_location_green.png')
                                            : require('../images/imagelists/My_location.png')
                                    }></Image>
                            </View>
                        </Marker>
                    </React.Fragment>
                );
            });
    }
};
const styles = StyleSheet.create({
    header: {
        position: 'absolute',
        width: '80%',
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
        borderRadius: 8,
        elevation: 5,
        top: 10,
        left: 30,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    subtitle: {
        fontSize: 14,
        color: 'gray',
    },
    icon: {
        width: 20,
        height: 20,
        resizeMode: 'cover',
    },
    distance: {
        backgroundColor: 'white',
        // paddingVertical: 2,
        // paddingHorizontal: 6,
        borderRadius: 5,
        fontSize: 12,
        fontWeight: 'bold',
        color: 'black',
        // marginBottom: 3,
        textAlign: 'center',
    },
    userImage: {
        width: 30,
        height: 30,
        borderRadius: 50,
        borderWidth: 2,
        borderColor: 'green',
        resizeMode: 'cover',
    },
});

module.exports = {
    ShowDeviceLocations,
    updateMarkers,
};
