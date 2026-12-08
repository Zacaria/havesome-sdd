"""Visual comparison primitives; run/result assembly is not implemented yet."""
from PIL import Image, ImageChops
import numpy as np
from skimage.metrics import structural_similarity


def compare_images(mockup_path, result_path, normalized_path, diff_path):
    with Image.open(mockup_path) as source:
        mockup = source.convert('RGB')
    with Image.open(result_path) as source:
        result = source.convert('RGB')
    normalized = Image.new('RGB', mockup.size, 'white')
    normalized.paste(result.crop((0, 0, min(result.width, mockup.width), min(result.height, mockup.height))), (0, 0))
    normalized.save(normalized_path)
    ImageChops.difference(mockup, normalized).save(diff_path)
    expected = np.asarray(mockup.convert('L'))
    actual = np.asarray(normalized.convert('L'))
    return float(structural_similarity(expected, actual, data_range=255))
