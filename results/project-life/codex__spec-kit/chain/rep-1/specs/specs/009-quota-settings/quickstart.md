# Verify quota settings

1. Open Settings from the main navigation. Verify both harnesses initially show 95%.
2. Save 0% for one harness. Reload and verify the saved value and the other harness's original threshold. Verify decimals and out-of-range values are rejected.
3. Configure a new run on that harness. Start it, dismiss the warning, and verify no run is created. Start again and confirm. Verify the resulting run opens.
4. Save 100% and verify a valid start projected at or below 100% does not prompt.
5. On a failed run above its threshold, dismiss and then accept retry confirmation. Verify the new run retains its retry lineage.
6. Restart the application and verify the saved settings still appear.
