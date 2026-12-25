import React from 'react';
import { ScrollView } from 'react-native';
import { APP_VERSION, CONTENT_SUMMARY_VI } from '../../app-info';
import { Banner, Body, Card, Screen, SectionTitle, contentStyle } from '../../components/ui';
import { ACADEMIC_DISCLAIMER_VI } from '../../index';

export function AboutScreen() {
  return (
    <Screen title="Giới thiệu" subtitle={`App-sinhton v${APP_VERSION}`} back emergency={false}>
      <ScrollView contentContainerStyle={contentStyle}>
        <Banner tone="caution" lines={[ACADEMIC_DISCLAIMER_VI]} />
        <Card>
          <SectionTitle>Nội dung</SectionTitle>
          <Body>
            {CONTENT_SUMMARY_VI}. Mọi công thức và cảnh báo an toàn lấy từ cơ sở dữ liệu đã được nhóm
            đối chiếu chéo từ ít nhất 2 nguồn uy tín, không do AI sinh trực tiếp.
          </Body>
        </Card>
        <Card>
          <SectionTitle>Nhận diện</SectionTitle>
          <Body>
            Mô hình chạy trên máy: imageomics/bioclip (ONNX int8, giấy phép MIT), kèm bộ lọc vật lạ
            ngoài từ điển và đề xuất vùng đa vật thể.
          </Body>
        </Card>
      </ScrollView>
    </Screen>
  );
}
