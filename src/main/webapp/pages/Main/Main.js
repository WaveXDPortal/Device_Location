/*
 * Use App.getDependency for Dependency Injection
 * eg: var DialogService = App.getDependency('DialogService');
 */

/*
 * This function will be invoked when any of this prefab's property is changed
 * @key: property name
 * @newVal: new value of the property
 * @oldVal: old value of the property
 */
const {
    ShowDeviceLocations, updateMarkers
} = require('../../../assets/resources/scripts/mapview');
Prefab.onPropertyChange = function (key, newVal, oldVal) {
    switch (key) {
        case "devicelist":
            getDeviceStatus();
            break;
    }
};
let deviceStatusList = [];
Prefab.onReady = function () {
    debugger
    // Prefab.height && (Prefab.Widgets.containerMaps.nativeElement.style.height = Prefab.height);
    // Prefab.width && (Prefab.Widgets.containerMaps.nativeElement.style.width = Prefab.width);
    if (Prefab.apirequire) {
        getDeviceStatus();
    }
    else {
        deviceStatusList = Prefab.devicelist;
    }
};

Prefab.handleMarkerPressEvent = function (data, distance) {
    debugger;
    data.distance = distance;
    Prefab.onShowdevicedetails({}, data);

}
Prefab.handleGoogleMapsError = function (data) {
    Prefab.onMapserror({}, data);
}
function renderDeviceLocations(props) {
    console.log("at render");
    const React = require('react');
    return React.createElement(ShowDeviceLocations, {
        devicelist: deviceStatusList,
        handleMarkerPressEvent: (device, distance) => Prefab.handleMarkerPressEvent(device, distance),
        mapStyles: Prefab.stylesformaps,
        iconFailure: Prefab.failureicon,
        iconSuccess: Prefab.successicon,
        deviceName: Prefab.devicetype,
        showUserLocation: Prefab.showuserlocation,
        showDeviceDetails: Prefab.deviceinfo,
        userImage: Prefab.userimage,
        showDeviceDistance: Prefab.showdevicedistance,
        handleMapsError: (errorMessage) => Prefab.handleGoogleMapsError(errorMessage)
    })
}
function renderDeviceLocationsMarker(props) {
    console.log("at render");
    const React = require('react');
    return React.createElement(updateMarkers, {
        devicelist: deviceStatusList,
        handleMarkerPressEvent: (device, distance) => Prefab.handleMarkerPressEvent(device, distance),
        handleMapsError: (errorMessage) => Prefab.handleGoogleMapsError(errorMessage)

    })
}


function getDeviceStatus() {
    debugger;
    if (Prefab.apirequire) {
        Prefab.Variables.wsGetStatusAllDevices.invoke({
            inputFields: {
                "RequestBody": Prefab.devicelist
            }
        }, function (data) {


            const isMockedData = Prefab.Variables.svIsMokedData.dataSet.dataValue;

            if (isMockedData) {


                const validDeviceCount = data.data.filter(item => item.device && item.location).length;
                const mockLocations = getRandomLatLon(5, validDeviceCount);

                let coordIndex = 0;

                data.data.forEach(item => {
                    if (item.device && item.location && coordIndex < mockLocations.length) {
                        const center = item?.location?.area?.center;
                        if (center) {

                            center.latitude = mockLocations[coordIndex].lat;
                            center.longitude = mockLocations[coordIndex].lon;

                            // if (item.location) {
                            //     var deviceType = Prefab.devicetype;
                            //     if (!deviceType || deviceType.trim() === "") {
                            //         deviceType = "ATM";
                            //     }
                            //     item.location.lastLocationTime = ${Prefab.devicetype} ${coordIndex + 1}
                            // }

                            coordIndex++;
                        }
                    }
                });
                deviceStatusList = data.data;
            }

            deviceStatusList = data.data;

            if (Prefab.Widgets.customDeviceLocations) {
                Prefab.Widgets.customDeviceLocations.show = true;
                Prefab.Widgets.customDeviceLocations.renderview = renderDeviceLocations;
            }
        })
    }
    else {

        const waitForCustomDeviceLocations = setInterval(() => {
            if (Prefab.Widgets.customDeviceLocations) {
                clearInterval(waitForCustomDeviceLocations);
                console.log(Prefab.devicelist);
                deviceStatusList = Prefab.devicelist;
                Prefab.showdevicedistance = true;
                Prefab.Widgets.customDeviceLocations.show = true;
                Prefab.Widgets.customDeviceLocations.showDeviceDistance = true;
                Prefab.Widgets.customDeviceLocations.renderview = renderDeviceLocations;
            }
        }, 100);
        // setTimeout(() => {
        //     console.log(Prefab.devicelist);
        //     deviceStatusList = Prefab.devicelist;
        //     Prefab.showdevicedistance = true;
        //     Prefab.Widgets.customDeviceLocations.show = true;
        //     Prefab.Widgets.customDeviceLocations.showDeviceDistance = true;
        //     Prefab.Widgets.customDeviceLocations.renderview = renderDeviceLocations;
        // }, 2000);

    }
}


function getRandomLatLon(radiusInKm, count) {
    const latitude = App.Variables.stvCurrentLatLong.dataSet.lat || 31.5;     // default to Texas center
    const longitude = App.Variables.stvCurrentLatLong.dataSet.long || -96.4;  // default to Texas center


    const radiusInDegrees = radiusInKm / 111;
    let locations = [];

    for (let i = 0; i < count; i++) {
        const randomAngle = Math.random() * 2 * Math.PI; // Random angle
        const randomDistance = Math.random() * radiusInDegrees; // Random distance within radius

        const newLat = latitude + (randomDistance * Math.cos(randomAngle));
        const newLon = longitude + (randomDistance * Math.sin(randomAngle)) / Math.cos(latitude * Math.PI / 180);

        locations.push({ lat: newLat, lon: newLon });
    }

    return locations;
}
function updateMarkersMap() {
    console.log(Prefab.devicelist);
    deviceStatusList = Prefab.devicelist;
    Prefab.showdevicedistance = true;
    Prefab.Widgets.customDeviceLocations.show = true;
    Prefab.Widgets.customDeviceLocations.showDeviceDistance = true;
    Prefab.Widgets.customDeviceLocations.renderview = renderDeviceLocationsMarker;
}

/*
 * Render Maps
 */
Prefab.renderMaps = function () {
    getDeviceStatus();
};


/*
 * updateMarkers 
 */
Prefab.updateMarkers = function () {
    updateMarkersMap();
};
