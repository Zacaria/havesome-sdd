from PIL import Image
from sdd.measure import compare_images


def test_ssim_identical_image_is_one(tmp_path):
    Image.new('RGB', (32, 32), 'white').save(tmp_path / 'a.png')
    value = compare_images(tmp_path / 'a.png', tmp_path / 'a.png', tmp_path / 'result.png', tmp_path / 'diff.png')
    assert value == 1.0
    assert Image.open(tmp_path / 'diff.png').size == (32, 32)


def test_result_is_cropped_or_padded_to_mockup_size(tmp_path):
    Image.new('RGB', (32, 32), 'white').save(tmp_path / 'a.png')
    Image.new('RGB', (16, 16), 'white').save(tmp_path / 'b.png')
    assert compare_images(tmp_path / 'a.png', tmp_path / 'b.png', tmp_path / 'result.png', tmp_path / 'diff.png') == 1.0
    assert Image.open(tmp_path / 'result.png').size == (32, 32)
