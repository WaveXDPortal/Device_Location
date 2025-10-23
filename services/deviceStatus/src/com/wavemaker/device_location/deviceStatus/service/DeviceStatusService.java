package com.wavemaker.device_location.deviceStatus.service;


import com.wavemaker.device_location.deviceStatus.model.*;
import com.wavemaker.device_location.deviceStatus.model.RootRequest;
import com.wavemaker.device_location.deviceStatus.model.RootResponse;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.lang.Object;
import org.springframework.util.MultiValueMap;
import feign.*;

public interface DeviceStatusService {

  /**
   * 
   * 
    * @param body RequestBody (optional)
   * @return RootResponse
   */
  @RequestLine("POST /device/status-location")
  @Headers({
    "Content-Type: application/json",
    "Accept: application/json",  })
  RootResponse invoke(RootRequest body);

}
