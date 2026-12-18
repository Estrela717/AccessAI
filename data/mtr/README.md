# 车站开放数据

香港特别行政区政府「资料一线通」[港铁线、车费和无障碍设施](https://data.gov.hk/sc-data/dataset/mtr-data-routes-fares-barrier-free-facilities)，资料由香港铁路有限公司提供。相关知识产权归香港特别行政区政府及有关机构所有，该数据集的知识产权拥有人为香港铁路有限公司。鸣谢香港特别行政区政府、香港铁路有限公司及 DATA.GOV.HK。使用与分发须保留本声明，并遵守[资料一线通使用条款](https://data.gov.hk/en/terms-and-conditions)。

2026 年 12 月 18 日下载的三个 UTF-8 CSV 按原始字节保存。检索日期只代表本项目获取文件的时间。下载入口分别为[线路及车站](https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv)、[设施类型](https://opendata.mtr.com.hk/data/barrier_free_facility_category.csv)、[车站设施](https://opendata.mtr.com.hk/data/barrier_free_facilities.csv)。各文件 SHA-256 由脚本写入上级目录的 transit.json。

在项目根目录运行 python scripts/prepare-transit.py 可离线重新生成索引。更新数据时先复核上游字段、授权、方向、编号及工程信息，再更改脚本中的获取日期并重新构建与测试。车站索引保存各设施的肯定记录，缺少肯定记录只表示未检索到相关依据。原始表仍保留全部 Y 和 N。

使用 UT 及分支 UT 的站序构建双向拓扑。机场快线与东涌线部分站名共用但车站编号不同，当前覆盖范围仅含其余九条重铁线路中可准确对照的 95 站。编号 47、56、70、888 的设施没有加入索引。没有擅加不同站名间的步行换乘，不计算票价、班次、实际步行距离或设备可用性。站序可用于预检，不代表车内直通或旅程全程无障碍。

另据[港铁升降机翻新及更换工程](https://www.mtr.com.hk/ch/customer/services/lift_replacement.html)提取两项公告的车站、范围与计划日期。工程计划可能调整。公告仅影响所指设备，途经该站与在该站使用有关设备须区分，实际安排请以运营方最新资料为准。
